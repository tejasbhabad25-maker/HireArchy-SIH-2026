from supabase import create_client, Client
from typing import Optional, Dict, Any, List
import redis
from .config import settings

class DatabaseManager:
    _instance: Optional['DatabaseManager'] = None
    _supabase_client: Optional[Client] = None
    _redis_client: Optional[redis.Redis] = None

    def __new__(cls):
        if cls._instance is None:
            cls._instance = super().__new__(cls)
            cls._instance._initialize_clients()
        return cls._instance

    def _initialize_clients(self):
        if settings.SUPABASE_URL and settings.SUPABASE_KEY:
            try:
                self._supabase_client = create_client(settings.SUPABASE_URL, settings.SUPABASE_KEY)
                print("Supabase client initialized")
            except Exception as e:
                print(f"Failed to initialize Supabase: {e}")

        if settings.REDIS_URL:
            try:
                self._redis_client = redis.from_url(settings.REDIS_URL, decode_responses=True)
                print("Redis client initialized")
            except Exception as e:
                print(f"Failed to initialize Redis: {e}")

    @property
    def supabase(self) -> Client:
        if not self._supabase_client:
            raise Exception("Supabase client not initialized. Check your .env file.")
        return self._supabase_client

    @property
    def redis(self) -> redis.Redis:
        if not self._redis_client:
            raise Exception("Redis client not initialized")
        return self._redis_client

    async def execute_query(self, table: str, query_type: str, data: Dict = None, filters: Dict = None):
        try:
            if query_type == "select":
                query = self.supabase.table(table).select("*")
                if filters:
                    for key, value in filters.items():
                        query = query.eq(key, value)
                response = query.execute()
            elif query_type == "insert":
                response = self.supabase.table(table).insert(data).execute()
            elif query_type == "update":
                query = self.supabase.table(table).update(data)
                if filters:
                    for key, value in filters.items():
                        query = query.eq(key, value)
                response = query.execute()
            elif query_type == "delete":
                query = self.supabase.table(table).delete()
                if filters:
                    for key, value in filters.items():
                        query = query.eq(key, value)
                response = query.execute()
            else:
                raise ValueError(f"Invalid query type: {query_type}")

            return response.data
        except Exception as e:
            print(f"Database error: {str(e)}")
            return None

db_manager = DatabaseManager()
