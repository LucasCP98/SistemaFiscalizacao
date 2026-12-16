using SistemaFiscalizacao.Application.Exceptions;

namespace SistemaFiscalizacao.API.Middlewares;

public class ExceptionMiddleware
{
    private readonly RequestDelegate _next;
    private readonly ILogger<ExceptionMiddleware> _logger;

    public ExceptionMiddleware(
        RequestDelegate next,
        ILogger<ExceptionMiddleware> logger)
    {
        _next = next;
        _logger = logger;
    }

    public async Task InvokeAsync(HttpContext context)
    {
        try
        {
            await _next(context);
        }
        catch (Exception ex)
        {
            if (context.RequestAborted.IsCancellationRequested)
                return;

            if (context.Response.HasStarted)
            {
                _logger.LogError(
                    ex,
                    "A resposta já havia começado quando ocorreu uma exceção na requisição {Method} {Path}.",
                    context.Request.Method,
                    context.Request.Path);

                throw;
            }

            var (statusCode, message) = GetExceptionDetails(ex);

            if (statusCode == StatusCodes.Status500InternalServerError)
            {
                _logger.LogError(
                    ex,
                    "Erro interno ao processar a requisição {Method} {Path}.",
                    context.Request.Method,
                    context.Request.Path);
            }
            else
            {
                _logger.LogWarning(
                    ex,
                    "Erro HTTP {StatusCode} ao processar a requisição {Method} {Path}.",
                    statusCode,
                    context.Request.Method,
                    context.Request.Path);
            }

            await HandleExceptionAsync(context, statusCode, message);
        }
    }

    private static (int StatusCode, string Message) GetExceptionDetails(
        Exception exception)
    {
        return exception switch
        {
            KeyNotFoundException =>
                (StatusCodes.Status404NotFound, exception.Message),

            ConflictException =>
                (StatusCodes.Status409Conflict, exception.Message),

            InvalidOperationException =>
                (StatusCodes.Status400BadRequest, exception.Message),

            _ =>
                (StatusCodes.Status500InternalServerError,
                 "Ocorreu um erro interno no servidor.")
        };
    }

    private static async Task HandleExceptionAsync(
        HttpContext context,
        int statusCode,
        string message)
    {
        context.Response.Clear();

        context.Response.StatusCode = statusCode;
        context.Response.ContentType = "application/json";

        var response = new
        {
            status = statusCode,
            mensagem = message
        };

        await context.Response.WriteAsJsonAsync(
            response,
            cancellationToken: context.RequestAborted);
    }
}
