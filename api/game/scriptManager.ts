import fs from 'fs';
import path from 'path';
import { Script } from './types.js';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

class ScriptManager {
  private scripts: Map<string, Script> = new Map();

  constructor() {
    this.loadScripts();
  }

  private loadScripts() {
    // In a real app, scan a directory. For now, we load the hardcoded one.
    // Assuming scripts are in api/game/scripts
    const scriptsDir = path.join(__dirname, 'scripts');
    if (!fs.existsSync(scriptsDir)) {
        fs.mkdirSync(scriptsDir, { recursive: true });
    }

    // Try to load mansion_mystery.json
    try {
        const scriptPath = path.join(scriptsDir, 'mansion_mystery.json');
        if (fs.existsSync(scriptPath)) {
            const data = fs.readFileSync(scriptPath, 'utf-8');
            const script = JSON.parse(data) as Script;
            this.scripts.set(script.id, script);
            console.log(`Loaded script: ${script.title}`);
        }
    } catch (e) {
        console.error("Failed to load scripts", e);
    }
  }

  getScript(id: string): Script | undefined {
    return this.scripts.get(id);
  }

  getAllScripts(): Script[] {
    return Array.from(this.scripts.values());
  }
}

export const scriptManager = new ScriptManager();
