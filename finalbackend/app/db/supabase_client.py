"""
Supabase client factory.

Two flavors of client are provided:

1. get_user_client(access_token) - built with the anon key, then the caller's
   Supabase JWT is attached to outgoing PostgREST requests. Row Level Security
   (RLS) policies defined in dbms/schema.sql evaluate `auth.uid()` /
   `auth.jwt()` against this token, so a student can only ever see/write rows
   RLS allows. Use this for almost everything.

2. get_service_client() - built with the service_role key, which bypasses RLS
   entirely. Use ONLY for trusted server-side aggregation (e.g. TPO-wide
   analytics) or operations that must cross RLS boundaries by design (e.g.
   writing an approved NOC's digital signature). Never expose this key to the
   frontend.
"""
from functools import lru_cache
from typing import Optional

from supabase import create_client, Client

from app.core.config import settings


class SupabaseNotConfigured(RuntimeError):
    pass


@lru_cache(maxsize=1)
def _base_anon_client() -> Client:
    if not settings.SUPABASE_URL or not settings.SUPABASE_ANON_KEY:
        raise SupabaseNotConfigured(
            "SUPABASE_URL / SUPABASE_ANON_KEY are not set. Copy backend/.env.example to "
            "backend/.env and fill in your Supabase project credentials."
        )
    return create_client(settings.SUPABASE_URL, settings.SUPABASE_ANON_KEY)


@lru_cache(maxsize=1)
def get_service_client() -> Client:
    if not settings.SUPABASE_URL or not settings.SUPABASE_SERVICE_ROLE_KEY:
        raise SupabaseNotConfigured(
            "SUPABASE_URL / SUPABASE_SERVICE_ROLE_KEY are not set. Copy backend/.env.example to "
            "backend/.env and fill in your Supabase project credentials."
        )
    return create_client(settings.SUPABASE_URL, settings.SUPABASE_SERVICE_ROLE_KEY)


def get_user_client(access_token: Optional[str] = None) -> Client:
    """Client that carries the requesting user's JWT so RLS applies."""
    client = create_client(settings.SUPABASE_URL, settings.SUPABASE_ANON_KEY)
    if access_token:
        # Attaches "Authorization: Bearer <token>" to PostgREST + Storage requests
        # so auth.uid() resolves inside RLS policies.
        client.postgrest.auth(access_token)
    return client
