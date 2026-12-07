from fastapi import APIRouter, Header

from features.analyses.usecases.create_analysis import CreateAnalysisRequest, create_analysis

router = APIRouter(prefix="/analyses")


@router.post("")
async def post_analysis(body: CreateAnalysisRequest, accept_language: str | None = Header(default=None)) -> dict:
    return create_analysis(body, accept_language)
