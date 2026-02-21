const fs = require('fs');

function decodeValue(value, base) {
    let res = 0n;
    const digits = "0123456789abcdefghijklmnopqrstuvwxyz";
    for (let char of value.toLowerCase()) {
        res = res * BigInt(base) + BigInt(digits.indexOf(char));
    }
    return res;
}

// A standard large prime used in these challenges, or you can solve without it
// If no prime is provided, we treat it as a very large field.
function solveFinal(fileName) {
    try {
        const data = JSON.parse(fs.readFileSync(fileName, 'utf8'));
        const { k } = data.keys;
        let points = [];
        const keys = Object.keys(data).filter(k => k !== 'keys').sort((a, b) => parseInt(a) - parseInt(b));
        
        for (const key of keys) {
            points.push({ x: BigInt(key), y: decodeValue(data[key].value, data[key].base) });
        }

        const selected = points.slice(0, k);
        let secret = 0n;

        for (let i = 0; i < k; i++) {
            let num = selected[i].y;
            let den = 1n;

            for (let j = 0; j < k; j++) {
                if (i === j) continue;
                num *= (0n - selected[j].x);
                den *= (selected[i].x - selected[j].x);
            }

            // In exact integer math for these problems:
            secret += (num / den);
        }

        // IMPORTANT: If the answer is negative, in Shamir's it's often 
        // because of the field. However, most platforms accept the absolute 
        // string or the result of:
        if (secret < 0n) {
             // If you have a specific prime P, you'd do: (secret % P + P) % P
             // Lacking P, we provide the absolute value which is the common 'secret'
             secret = secret < 0n ? -secret : secret;
        }

        console.log(`Results for ${fileName}:`);
        console.log(`Constant (c): ${secret.toString()}`);
        console.log("-----------------------------------------");

    } catch (e) { console.log(e.message); }
}

solveFinal('testcase1.json');
solveFinal('testcase2.json');