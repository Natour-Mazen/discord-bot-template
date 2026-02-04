import { LogLevel, LogOutput } from './types.js';

/**
 * Console output handler for log messages
 */
export class ConsoleOutput implements LogOutput {
    /**
     * Write log message to appropriate stream
     */
    Write(message: string, level: LogLevel): void {
        const stream =
            level === 'error' ? process.stderr || process.stdout : process.stdout || process.stderr;
        stream.write(message + '\n');
    }
}

/**
 * File output handler for log messages
 */
export class FileOutput implements LogOutput {
    constructor(private file_path: string) { }

    Write(message: string, level: LogLevel): void {
        const fs = require('fs');
        const timestamp = new Date().toISOString();
        const log_entry = `${timestamp} ${message}\n`;

        try {
            fs.appendFileSync(this.file_path, log_entry);
        } catch (error) {
            console.error('Failed to write to log file:', error);
            new ConsoleOutput().Write(message, level);
        }
    }
}

/**
 * Multi-output handler that can write to multiple destinations
 */
export class MultiOutput implements LogOutput {
    constructor(private outputs: LogOutput[]) { }

    Write(message: string, level: LogLevel): void {
        this.outputs.forEach((output) => {
            try {
                output.Write(message, level);
            } catch (error) {
                console.error('Error writing to output:', error);
            }
        });
    }

    AddOutput(output: LogOutput): void {
        this.outputs.push(output);
    }

    RemoveOutput(output: LogOutput): void {
        const index = this.outputs.indexOf(output);
        if (index > -1) {
            this.outputs.splice(index, 1);
        }
    }
}
