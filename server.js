const express = require('express');
const scrapeLegoSetsDynamic = require('./scraper');

const app = express();
const PORT = process.env.PORT || 3000;

app.get('/', async (req, res) => {
    
    try {
        const products = await scrapeLegoSetsDynamic();
        let tableRowsHTML = '';

        products.forEach(product => {
            const formattedPrice = product.price.toFixed(2).replace('.', ',');
            const formattedUnitPrice = product.unitPrice.toFixed(2).replace('.', ',');
            
            tableRowsHTML += `
                <tr>
                    <td>${product.name} <br><small>(${product.pieces} szt.)</small></td>
                    <td>${formattedPrice} zł</td>
                    <td><strong>${formattedUnitPrice} zł</strong></td>
                    <td><a href="${product.link}" target="_blank">Zobacz</a></td>
                </tr>`;
        });

        const fullHTML = `
            <!DOCTYPE html>
            <html lang="pl">
            <head>
                <meta charset="UTF-8">
                <meta name="viewport" content="width=device-width, initial-scale=1.0">
                <title>Scraper LEGO Star Wars - Dynamiczny</title>
                <style>
                    body { font-family: Arial, sans-serif; background-color: #f4f4f9; margin: 0; padding: 20px; color: #333; }
                    h1 { text-align: center; }
                    table { width: 100%; max-width: 1000px; margin: 20px auto; border-collapse: collapse; background-color: #fff; box-shadow: 0 2px 5px rgba(0,0,0,0.1); }
                    th, td { padding: 12px 15px; text-align: left; border-bottom: 1px solid #ddd; }
                    th { background-color: #0055A6; color: white; }
                    tr:hover { background-color: #f1f1f1; }
                    a { color: #0055A6; text-decoration: none; font-weight: bold; }
                    a:hover { text-decoration: underline; }
                </style>
            </head>
            <body>
                <h1>Ranking zestawów LEGO Star Wars</h1>
                <p style="text-align:center">Pobrano ${products.length} zestawów ze wszystkich stron na żywo.</p>
                <table>
                    <thead>
                        <tr><th>Nazwa zestawu</th><th>Cena za zestaw (PLN)</th><th>Cena za klocek (PLN)</th><th>Link</th></tr>
                    </thead>
                    <tbody>
                        ${tableRowsHTML}
                    </tbody>
                </table>
            </body>
            </html>
        `;

        res.send(fullHTML);

    } catch (error) {
        res.status(500).send('<h1>Wystąpił błąd serwera.</h1>');
    }
});

app.listen(PORT, '0.0.0.0', () => {
    console.log(`Serwer działa na porcie: ${PORT}`);
});
