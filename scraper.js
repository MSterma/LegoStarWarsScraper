const axios = require('axios');
const { JSDOM } = require('jsdom');

const BASE_URL = 'https://www.lego.com';
const THEME_PATH = '/pl-pl/themes/star-wars';

function extractProductsFromDocument(document) {
    const products = [];
    const productNodes = document.querySelectorAll('[data-test="product-leaf"]');

    productNodes.forEach(node => {
        const nameNode = node.querySelector('[data-test="markup"]');
        const name = nameNode ? nameNode.textContent.trim() : 'Brak nazwy';

        const linkNode = node.querySelector('[data-test="product-leaf-title"]');
        const link = linkNode ? BASE_URL + linkNode.getAttribute('href') : '#';

        const priceNode = node.querySelector('[data-test="product-leaf-price"]');
        let price = 0;
        if (priceNode) {
            const priceText = priceNode.textContent.replace(/\s/g, '').replace('zł', '').replace(',', '.');
            price = parseFloat(priceText);
        }

        const piecesNode = node.querySelector('[data-test="product-leaf-piece-count-label"]');
        let pieces = 0;
        if (piecesNode) {
            const piecesText = piecesNode.textContent.replace(/\D/g, '');
            pieces = parseInt(piecesText, 10);
        }

        if (price > 0 && pieces > 0 && !isNaN(price) && !isNaN(pieces)) {
            const unitPrice = price / pieces;
            products.push({ name, price, pieces, unitPrice, link });
        }
    });

    return products;
}

async function scrapeSinglePage(pageNumber) {
    const url = `${BASE_URL}${THEME_PATH}?page=${pageNumber}`;
    try {
        const response = await axios.get(url, {
            headers: { 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) Chrome/120.0.0.0' }
        });
        const dom = new JSDOM(response.data);
        return extractProductsFromDocument(dom.window.document);
    } catch (error) {
        return [];
    }
}

async function scrapeLegoSetsDynamic() {
    console.time("Całkowity czas skrapowania");
    let allProducts = [];
    let totalPages = 1;
    try {
        const urlPage1 = `${BASE_URL}${THEME_PATH}?page=1`;
        const responsePage1 = await axios.get(urlPage1, {
            headers: { 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) Chrome/120.0.0.0' }
        });
        const dom = new JSDOM(responsePage1.data);
        const document = dom.window.document;

        const productsPage1 = extractProductsFromDocument(document);
        allProducts.push(...productsPage1);

        const paginationElements = document.querySelectorAll('a[href*="page="], [data-test^="pagination-"]');
        
        paginationElements.forEach(el => {
            const pageNum = parseInt(el.textContent.trim(), 10);
            if (!isNaN(pageNum) && pageNum > totalPages) {
                totalPages = pageNum;
            }
        });


    } catch (error) {
        return [];
    }

    if (totalPages > 1) {
        const scrapePromises = [];
        
        for (let i = 2; i <= totalPages; i++) {
            scrapePromises.push(scrapeSinglePage(i));
        }
        const resultsArray = await Promise.all(scrapePromises);
        allProducts.push(...resultsArray.flat());
    }

    allProducts.sort((a, b) => a.unitPrice - b.unitPrice);
    
    console.timeEnd("Całkowity czas skrapowania");
    return allProducts;
}

module.exports = scrapeLegoSetsDynamic;