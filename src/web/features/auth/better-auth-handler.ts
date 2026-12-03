import { toNextJsHandler } from "better-auth/next-js";
import { ensureAuthSeeded } from "../../server/auth/instance";

const handlers = async () => toNextJsHandler(await ensureAuthSeeded());

export const GET = async (request: Request) => (await handlers()).GET(request);
export const POST = async (request: Request) => (await handlers()).POST(request);
