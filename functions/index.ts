/// <reference lib="deno.ns" />
import "./shim.ts";
import { handler } from "./handler.ts";

Deno.serve(handler);