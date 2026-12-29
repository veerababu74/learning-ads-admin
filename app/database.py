"""Database connection, tables and sessions."""

from collections.abc import Iterator
from typing import Annotated

from fastapi import Depends, Request
from sqlalchemy import DDL, Engine, create_engine, make_url
from sqlalchemy.orm import DeclarativeBase, Session


class Base(DeclarativeBase):
    """Base class of the tables."""


def open_database(url: str) -> Engine:
    """Connect to Supabase, or to SQLite in the tests."""
    parsed = make_url(url)
    if not parsed.drivername.startswith("postgres"):
        return create_engine(parsed)
    return create_engine(
        parsed.set(drivername="postgresql+psycopg"),
        pool_pre_ping=True,
        connect_args={"connect_timeout": 10, "prepare_threshold": None},
    )


def create_tables(engine: Engine) -> None:
    """Create missing tables."""
    # shortcut: never alters a table that exists, add Alembic when a column changes
    Base.metadata.create_all(engine)
    if engine.dialect.name == "postgresql":
        with engine.begin() as connection:
            for table in Base.metadata.sorted_tables:
                # Without this, Supabase's public Data API could read and change the rows.
                connection.execute(DDL(f"ALTER TABLE {table.name} ENABLE ROW LEVEL SECURITY"))


def get_db(request: Request) -> Iterator[Session]:
    """Give one database session per request."""
    with Session(request.app.state.engine) as session:
        yield session


Db = Annotated[Session, Depends(get_db)]
