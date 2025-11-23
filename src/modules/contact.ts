import { Elysia, t } from "elysia"
import { supabase } from "../libs/supabase"
import { authguard } from "../libs/auth-guard"

export const contact = (app: Elysia) =>
  app.group("/contact", (app) =>
    app
      .use(authguard)
      .get(
        "/:id",
        async ({ params: { id } }) => {
          const { data, error } = await supabase().from("contact").select().eq("id", id)
          if (error) return error
          return {
            success: !!data[0],
            data: data[0] ?? null,
          }
        },
        {}
      )
      .get(
        "/getAll",
        async ({ userId }) => {
          const { data, error } = await supabase().from("contact").select().eq("user_id", userId)
          if (error) return error
          return {
            success: data?.length >= 0,
            data: data ?? null
          }
        }
      )
      .put(
        "/create",
        async ({ body, userId }) => {
          const { data, error } = await supabase()
            .from("contact")
            .insert({
              user_id: userId,
              ...body,
            })
            .select("id")

          if (error) return error

          return data[0]
        },
        {
          body: t.Object({
            image: t.Optional(t.String()),
            firstname: t.Optional(t.String()),
            middlename: t.Optional(t.String()),
            lastname: t.Optional(t.String()),
            jobtitle: t.Optional(t.String()),
            company: t.Optional(t.String()),
            emails: t.Optional(t.Array(t.String())),
            phones: t.Optional(t.Array(t.String())),
            addresses: t.Optional(t.Array(t.String())),
            note: t.Optional(t.String()),
          }),
        }
      )
      .patch(
        "/edit/:id",
        async ({ body, params: { id }, userId }) => {
          const { data, error } = await supabase()
            .from("contact")
            .update({ ...body })
            .eq("user_id", userId)
            .eq("id", id)
            .select("id")

          if (error) return error
          return data[0]
        },
        {
          body: t.Object({
            image: t.Optional(t.String()),
            firstname: t.Optional(t.String()),
            middlename: t.Optional(t.String()),
            lastname: t.Optional(t.String()),
            jobtitle: t.Optional(t.String()),
            company: t.Optional(t.String()),
            emails: t.Optional(t.Array(t.String())),
            phones: t.Optional(t.Array(t.String())),
            addresses: t.Optional(t.Array(t.String())),
            note: t.Optional(t.String()),
          }),
        }
      )
      .delete(
        "/delete/:id",
        async ({ params: { id }, userId }) => {
          const { data, error } = await supabase()
            .from("contact")
            .delete()
            .eq("id", id)
            .eq("user_id", userId)
            .select("id")

          if (error) return error

          return {
            success: data === null || !!data?.length,
          }
        },
        {}
      )
  )
