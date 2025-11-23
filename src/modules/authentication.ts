import { Elysia, t } from "elysia"
import { supabase } from "../libs/supabase"

export const auth = (app: Elysia) =>
  app.group("/auth", (app) =>
    app
      .model({
        sign: t.Object({
          email: t.String({
            format: "email",
          }),
          password: t.String({
            minLength: 8,
          }),
        }),
      })
      .post(
        "/sign-up",
        async ({ body }) => {
          const { data, error } = await supabase().auth.signUp(body)
          if (error) return error

          return data.user
        },
        {
          body: "sign",
        }
      )
      .post(
        "/sign-in",
        async ({ body, cookie: { access_token, refresh_token } }) => {
          const { data, error } = await supabase().auth.signInWithPassword(body)
          if (error) return error
          access_token.set({
            value: data.session.access_token,
            httpOnly: true,
            secure: true,
            sameSite: true,
          })
          refresh_token.set({
            value: data.session.refresh_token,
            httpOnly: true,
            secure: true,
            sameSite: true,
          })

          return data.user
        },
        {
          body: "sign",
          cookie: t.Object({
            access_token: t.Optional(t.String()),
            refresh_token: t.Optional(t.String()),
          }),
        }
      )
      .get(
        "/refresh",
        async ({ cookie: { refresh_token } }) => {
          const { data: refreshed, error: refreshError } = await supabase().auth.refreshSession({
            refresh_token: refresh_token.value,
          })
          if (refreshError) return refreshError
          refresh_token.set({
            value: refreshed.session!.refresh_token,
            httpOnly: true,
            secure: true,
            sameSite: true,
          })
          return refreshed.user
        },
        {
          cookie: t.Cookie({
            refresh_token: t.String(),
          }),
        }
      )
      .get(
        "/sign-out",
        async ({ cookie: { access_token, refresh_token } }) => {
          const { error } = await supabase().auth.signOut({ scope: "local" })
          if (error) return error
          access_token.remove()
          refresh_token.remove()
          return {
            success: true,
            test: access_token.value
          }
        },
        {
          cookie: t.Object({
            access_token: t.Optional(t.String()),
            refresh_token: t.Optional(t.String()),
          }),
        }
      )
  )
