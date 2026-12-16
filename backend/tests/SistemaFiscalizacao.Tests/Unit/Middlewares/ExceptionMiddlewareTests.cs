using Microsoft.AspNetCore.Http;
using Microsoft.Extensions.Logging.Abstractions;
using SistemaFiscalizacao.API.Middlewares;
using SistemaFiscalizacao.Application.Exceptions;

namespace SistemaFiscalizacao.Tests.Unit.Middlewares;

public class ExceptionMiddlewareTests
{
    [Fact]
    public async Task InvokeAsync_InvalidOperationException_Returns400()
    {
        var context = await ExecuteMiddleware(
            new InvalidOperationException("Operação inválida."));

        Assert.Equal(StatusCodes.Status400BadRequest, context.Response.StatusCode);

        var response = await ReadResponse(context);

        Assert.Contains("Operação inválida.", response);
        Assert.Contains("400", response);
    }

    [Fact]
    public async Task InvokeAsync_KeyNotFoundException_Returns404()
    {
        var context = await ExecuteMiddleware(
            new KeyNotFoundException("Registro não encontrado."));

        Assert.Equal(StatusCodes.Status404NotFound, context.Response.StatusCode);

        var response = await ReadResponse(context);

        Assert.Contains("Registro não encontrado.", response);
        Assert.Contains("404", response);
    }

    [Fact]
    public async Task InvokeAsync_ConflictException_Returns409()
    {
        var context = await ExecuteMiddleware(
            new ConflictException("Registro duplicado."));

        Assert.Equal(StatusCodes.Status409Conflict, context.Response.StatusCode);

        var response = await ReadResponse(context);

        Assert.Contains("Registro duplicado.", response);
        Assert.Contains("409", response);
    }

    [Fact]
    public async Task InvokeAsync_GenericException_Returns500WithoutExposingDetails()
    {
        var context = await ExecuteMiddleware(
            new Exception("Erro interno confidencial."));

        Assert.Equal(
            StatusCodes.Status500InternalServerError,
            context.Response.StatusCode);

        var response = await ReadResponse(context);

        Assert.Contains("Ocorreu um erro interno no servidor.", response);
        Assert.DoesNotContain("Erro interno confidencial.", response);
        Assert.Contains("500", response);
    }

    private static async Task<DefaultHttpContext> ExecuteMiddleware(
        Exception exception)
    {
        var context = new DefaultHttpContext();

        context.Response.Body = new MemoryStream();

        var middleware = new ExceptionMiddleware(
            _ => throw exception,
            NullLogger<ExceptionMiddleware>.Instance);

        await middleware.InvokeAsync(context);

        return context;
    }

    private static async Task<string> ReadResponse(
        DefaultHttpContext context)
    {
        context.Response.Body.Position = 0;

        using var reader = new StreamReader(context.Response.Body);

        return await reader.ReadToEndAsync();
    }
}
