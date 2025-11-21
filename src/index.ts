import { Elysia } from "elysia"
import { auth } from "./modules/authentication"
import { contact } from "./modules/contact"
import swagger from "@elysiajs/swagger"

const app = new Elysia()
  .use(swagger())
  .use(auth)
  .use(contact)
  .get("/", () => "Hello Elysia")
  .listen(3000)

console.log(`🦊 Elysia is running at ${app.server?.hostname}:${app.server?.port}`)
