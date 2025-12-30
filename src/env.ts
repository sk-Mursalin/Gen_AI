import dotenv from "dotenv";

let load = false;

export function loadEnv(): void {
    if (load) return
    dotenv.config();
    load = true
}