import { Client, TablesDB, ID, AppwriteException } from 'appwrite';

const endpoint = import.meta.env.VITE_APPWRITE_ENDPOINT;
const projectId = import.meta.env.VITE_APPWRITE_PROJECT_ID;
const databaseId = import.meta.env.VITE_APPWRITE_DATABASE_ID;
const tableId = import.meta.env.VITE_APPWRITE_TABLE_ID;

if (!endpoint || !projectId || !databaseId || !tableId) {
    throw new Error(
        'Missing Appwrite environment variables. Check VITE_APPWRITE_ENDPOINT, VITE_APPWRITE_PROJECT_ID, VITE_APPWRITE_DATABASE_ID, VITE_APPWRITE_TABLE_ID.'
    );
}

export const client = new Client().setEndpoint(endpoint).setProject(projectId);

export const tablesDB = new TablesDB(client);

export type WaitlistInput = {
    name: string;
    email: string;
};

export type WaitlistResult =
    | { ok: true }
    | { ok: false; reason: 'duplicate'; message: string }
    | { ok: false; reason: 'unknown'; message: string };

/**
 * Create a new waitlist entry. Returns a discriminated union describing
 * success, a duplicate-email rejection, or an unexpected failure.
 *
 * The caller never touches the Appwrite SDK directly — all request shaping
 * lives here.
 */
export async function createWaitlistEntry({
    name,
    email,
}: WaitlistInput): Promise<WaitlistResult> {
    try {
        await tablesDB.createRow({
            databaseId,
            tableId,
            rowId: ID.unique(),
            data: { name, email },
        });
        return { ok: true };
    } catch (error) {
        if (error instanceof AppwriteException) {
            const isDuplicate = error.code === 409;

            if (isDuplicate) {
                return {
                    ok: false,
                    reason: 'duplicate',
                    message: "You're already on the list. We'll be in touch.",
                };
            }

            return {
                ok: false,
                reason: 'unknown',
                message:
                    error.message ||
                    'Something went wrong. Please try again in a moment.',
            };
        }

        return {
            ok: false,
            reason: 'unknown',
            message: 'Network error. Check your connection and try again.',
        };
    }
}
