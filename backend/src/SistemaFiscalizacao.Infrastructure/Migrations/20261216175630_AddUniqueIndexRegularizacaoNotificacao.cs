using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace SistemaFiscalizacao.Infrastructure.Migrations
{
    /// <inheritdoc />
    public partial class AddUniqueIndexRegularizacaoNotificacao : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropIndex(
                name: "IX_Regularizacoes_NotificacaoId",
                table: "Regularizacoes");

            migrationBuilder.CreateIndex(
                name: "IX_Regularizacoes_NotificacaoId",
                table: "Regularizacoes",
                column: "NotificacaoId",
                unique: true);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropIndex(
                name: "IX_Regularizacoes_NotificacaoId",
                table: "Regularizacoes");

            migrationBuilder.CreateIndex(
                name: "IX_Regularizacoes_NotificacaoId",
                table: "Regularizacoes",
                column: "NotificacaoId");
        }
    }
}
