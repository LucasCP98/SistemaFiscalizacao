using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace SistemaFiscalizacao.Infrastructure.Migrations
{
    /// <inheritdoc />
    public partial class AddUniqueNotificacaoPorVistoria : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropIndex(
                name: "IX_Notificacoes_VistoriaId",
                table: "Notificacoes");

            migrationBuilder.CreateIndex(
                name: "IX_Notificacoes_VistoriaId",
                table: "Notificacoes",
                column: "VistoriaId",
                unique: true);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropIndex(
                name: "IX_Notificacoes_VistoriaId",
                table: "Notificacoes");

            migrationBuilder.CreateIndex(
                name: "IX_Notificacoes_VistoriaId",
                table: "Notificacoes",
                column: "VistoriaId");
        }
    }
}
