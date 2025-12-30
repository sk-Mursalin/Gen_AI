import { loadEnv } from "./env"
import { selectModel } from "./provider"

async function main() {
    loadEnv()

    try {
        const result = await selectModel();
        // process.stdout.write(JSON.stringify(result, null, 2) + "\n")
        console.log(result);

    }
    catch (err) {
        const message = err instanceof Error ? err.message : err
        console.log(message);
    }
}

main()