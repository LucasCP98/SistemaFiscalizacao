
using Microsoft.OpenApi;

namespace SistemaFiscalizacao.API.Configurations
{
    public static class SwaggerConfiguration
    {
        private static readonly string AppName =
            "Sistema de Fiscalização - API Principal";

        private static readonly string AppDescription =
            "API principal do Sistema de Fiscalização.";

        public static IServiceCollection AddSwaggerConfig(
            this IServiceCollection services)
        {
            services.AddSwaggerGen(options =>
            {
                options.SwaggerDoc("v1", new OpenApiInfo
                {
                    Title = AppName,
                    Version = "v1",
                    Description = AppDescription,
                    Contact = new OpenApiContact
                    {
                        Name = "Lucas Costa",
                        Url = new Uri("https://github.com/LucasCP98")
                    },
                    License = new OpenApiLicense
                    {
                        Name = "MIT",
                        Url = new Uri("https://github.com/LucasCP98")
                    }
                });

                options.CustomSchemaIds(type => type.FullName);

                var xmlFile =
                    $"{typeof(SwaggerConfiguration).Assembly.GetName().Name}.xml";

                var xmlPath = Path.Combine(
                    AppContext.BaseDirectory,
                    xmlFile);

                options.IncludeXmlComments(xmlPath);
            });

            return services;
        }

        public static IApplicationBuilder UseSwaggerConfiguration(
            this IApplicationBuilder app)
        {
            app.UseSwagger();

            app.UseSwaggerUI(options =>
            {
                options.SwaggerEndpoint(
                    "/swagger/v1/swagger.json",
                    "v1");

                options.RoutePrefix = "swagger-ui";
                options.DocumentTitle = AppName;
            });

            return app;
        }
    }
}
