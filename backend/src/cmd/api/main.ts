import 'dotenv/config';
import { createApp } from './app.js';
import { DatabaseRepository } from '../../internal/repository/db.js';

const port = process.env.PORT || 3000;
const dbRepo = new DatabaseRepository();
const app = createApp(dbRepo);

app.listen(port, () => {
    console.log(`[API] Server is running on port ${port}`);
});
