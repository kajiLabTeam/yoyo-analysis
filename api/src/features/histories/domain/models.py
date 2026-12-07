"""D1 の histories テーブルの ORM モデル．テーブル定義は api/migrations/ の SQL と揃えること．"""

from sqlalchemy import Float, Index, Integer, String, Text, UniqueConstraint
from sqlalchemy.orm import DeclarativeBase, Mapped, mapped_column


class Base(DeclarativeBase):
    pass


class History(Base):
    __tablename__ = "histories"
    __table_args__ = (
        UniqueConstraint("user_name", "trick", "attempt"),
        Index("idx_histories_created_at", "created_at"),
    )

    id: Mapped[str] = mapped_column(String, primary_key=True)
    created_at: Mapped[str] = mapped_column(String)
    user_name: Mapped[str] = mapped_column(String)
    attempt: Mapped[int] = mapped_column(Integer)
    trick: Mapped[str] = mapped_column(String)
    hand: Mapped[str] = mapped_column(String)
    player: Mapped[str | None] = mapped_column(String, nullable=True)
    total_score: Mapped[float] = mapped_column(Float)
    score: Mapped[float] = mapped_column(Float)
    loop_count: Mapped[int] = mapped_column(Integer)
    stable_loop: Mapped[int | None] = mapped_column(Integer, nullable=True)
    pro_distance_mean: Mapped[float | None] = mapped_column(Float, nullable=True)
    loop_mean_duration: Mapped[float | None] = mapped_column(Float, nullable=True)
    loop_std_duration: Mapped[float | None] = mapped_column(Float, nullable=True)
    snap_median: Mapped[float | None] = mapped_column(Float, nullable=True)
    snap_std: Mapped[float | None] = mapped_column(Float, nullable=True)
    type: Mapped[str] = mapped_column(String)
    comments_json: Mapped[str] = mapped_column(Text)
    charts_key: Mapped[str] = mapped_column(String)
    samples_key: Mapped[str] = mapped_column(String)
    video_key: Mapped[str | None] = mapped_column(String, nullable=True)
    video_content_type: Mapped[str | None] = mapped_column(String, nullable=True)
