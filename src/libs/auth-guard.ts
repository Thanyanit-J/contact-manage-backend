import { Elysia, t } from "elysia"
import { supabase } from "./supabase"

export const authguard = (app: Elysia) =>
  app
    .guard({
      cookie: t.Cookie({
        access_token: t.Optional(t.String()),
        refresh_token: t.Optional(t.String()),
      }),
    })
    .derive(async ({ cookie: { access_token, refresh_token } }) => {
      const { data, error } = await supabase().auth.getUser(access_token.value)
      if (data.user)
        return {
          userId: data.user.id,
        }

      const { data: refreshed, error: refreshError } = await supabase().auth.refreshSession({
        refresh_token: refresh_token.value ?? "",
      })

      if (refreshError) throw error

      access_token.set({
        value: refreshed.session!.access_token,
        httpOnly: true,
        secure: true,
        sameSite: true,
      })
      refresh_token.set({
        value: refreshed.session!.refresh_token,
        httpOnly: true,
        secure: true,
        sameSite: true,
      })

      return {
        userId: refreshed.user!.id,
      }
    })
