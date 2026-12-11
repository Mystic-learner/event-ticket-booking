"""Translation of domain and framework errors into the uniform error body."""

from http import HTTPStatus

from fastapi import FastAPI, Request
from fastapi.exceptions import RequestValidationError
from fastapi.responses import JSONResponse
from starlette.exceptions import HTTPException as StarletteHTTPException

from app.core.errors import AppError

VALIDATION_ERROR_CODE = "VALIDATION_ERROR"
UNNAMED_FIELD = "request"
GENERIC_HTTP_ERROR_CODE = "HTTP_ERROR"
HTTP_ERROR_CODES = {
    HTTPStatus.NOT_FOUND: "NOT_FOUND",
    HTTPStatus.METHOD_NOT_ALLOWED: "METHOD_NOT_ALLOWED",
}


def error_response(status_code: int, code: str, message: str) -> JSONResponse:
    """Build a response carrying the uniform error body."""
    return JSONResponse(
        status_code=status_code,
        content={"error": {"code": code, "message": message}},
    )


def _describe_validation_error(exc: RequestValidationError) -> str:
    """Summarise every failed field as 'field: reason', separated by semicolons."""
    parts = []
    for error in exc.errors():
        field = ".".join(str(part) for part in error["loc"][1:]) or UNNAMED_FIELD
        parts.append(f"{field}: {error['msg']}")
    return "; ".join(parts)


def register_exception_handlers(app: FastAPI) -> None:
    """Install handlers so every error leaves the API in the uniform shape."""

    @app.exception_handler(AppError)
    async def handle_app_error(_: Request, exc: AppError) -> JSONResponse:
        return error_response(exc.status_code, exc.code, exc.message)

    @app.exception_handler(RequestValidationError)
    async def handle_validation_error(_: Request, exc: RequestValidationError) -> JSONResponse:
        return error_response(
            HTTPStatus.UNPROCESSABLE_ENTITY,
            VALIDATION_ERROR_CODE,
            _describe_validation_error(exc),
        )

    @app.exception_handler(StarletteHTTPException)
    async def handle_http_error(_: Request, exc: StarletteHTTPException) -> JSONResponse:
        code = HTTP_ERROR_CODES.get(exc.status_code, GENERIC_HTTP_ERROR_CODE)
        return error_response(exc.status_code, code, str(exc.detail))
