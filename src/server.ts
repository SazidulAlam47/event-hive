/* eslint-disable no-console */
import { Server } from 'http';
import app from './app';
import env from './config/env';
import initDb from './config/db';

const port = Number(env.port);

let server: Server;

async function main() {
    try {
        await initDb();

        server = app.listen(port, () => {
            console.log('Event Hive Server is listening on port', port);
        });
    } catch (error) {
        console.log(error);
    }
}

main();

const exitHandler = () => {
    if (server) {
        server.close(() => {
            console.info('Server shutting down ...');
        });
    }
    process.exit(1);
};

process.on('uncaughtException', (error) => {
    console.log(error);
    exitHandler();
});

process.on('unhandledRejection', (error) => {
    console.log(error);
    exitHandler();
});
