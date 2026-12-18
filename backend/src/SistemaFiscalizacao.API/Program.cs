using System.Text.Json.Serialization;
using Microsoft.AspNetCore.Mvc;
using SistemaFiscalizacao.API.Configurations;
using SistemaFiscalizacao.API.Middlewares;
using SistemaFiscalizacao.Application.Services;
using SistemaFiscalizacao.Application.Services.Implementation;
using SistemaFiscalizacao.Infrastructure.Repositories;
using SistemaFiscalizacao.Infrastructure.Transactions;

var builder = WebApplication.CreateBuilder(args);

// Configuração de logs
builder.AddSerilogLogging();

// Configuração dos Controllers e serialização JSON
builder.Services
    .AddControllers()
    .AddJsonOptions(options =>
    {
        options.JsonSerializerOptions.Converters.Add(
            new JsonStringEnumConverter()
        );
    })
    .AddContentNegotiation();

// Configuração de CORS
builder.Services.AddCors(options =>
{
    options.AddPolicy("Frontend", policy =>
    {
        policy
            .WithOrigins("http://localhost:5173")
            .AllowAnyHeader()
            .AllowAnyMethod();
    });
});

// Desabilita o mapeamento automático de respostas de erro para ProblemDetails
builder.Services.Configure<ApiBehaviorOptions>(options =>
{
    options.SuppressMapClientErrors = true;
});

builder.Services.AddAuthorization();

// Configurações do Swagger, OpenAPI e Rotas
builder.Services.AddEndpointsApiExplorer();
builder.Services.AddOpenAPIConfig();
builder.Services.AddSwaggerConfig();
builder.Services.AddRouteConfig();

// Configuração do Banco de Dados
builder.Services.AddDatabaseConfiguration(builder.Configuration);

// Injeção de Dependência dos Serviços
builder.Services.AddScoped<IDenunciaService, DenunciaServiceImplementation>();
builder.Services.AddScoped<IVistoriaService, VistoriaServiceImplementation>();
builder.Services.AddScoped<ITransactionManager, TransactionManager>();
builder.Services.AddScoped<INotificacaoService, NotificacaoServiceImplementation>();
builder.Services.AddScoped<IRegularizacaoService, RegularizacaoServiceImplementation>();
builder.Services.AddScoped<IProcessoInfracaoService, ProcessoInfracaoServiceImplementation>();
builder.Services.AddScoped<IMultaService, MultaServiceImplementation>();
builder.Services.AddScoped<IRecursoService, RecursoServiceImplementation>();
builder.Services.AddScoped<IPagamentoService, PagamentoServiceImplementation>();

// Serviço do Dashboard
builder.Services.AddScoped<IDashboardService, DashboardServiceImplementation>();

// Injeção de Dependência do Repositório Genérico
builder.Services.AddScoped(typeof(IRepository<>), typeof(Repository<>));

var app = builder.Build();

// Middleware global de tratamento de exceções
app.UseMiddleware<ExceptionMiddleware>();

app.UseHttpsRedirection();

// Libera o acesso do Front-end
app.UseCors("Frontend");

app.UseAuthorization();

app.MapControllers();

// Ativação das interfaces visuais da API
app.UseSwaggerConfiguration();
app.UseScalarConfiguration();

app.Run();
