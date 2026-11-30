using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace SistemaFiscalizacao.Infrastructure.Migrations
{
    /// <inheritdoc />
    public partial class AddUniqueNumeroVistoria : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropIndex(
                name: "IX_Vistorias_DenunciaId",
                table: "Vistorias");

            migrationBuilder.CreateIndex(
                name: "IX_Vistorias_DenunciaId_NumeroVistoria",
                table: "Vistorias",
                columns: new[] { "DenunciaId", "NumeroVistoria" },
                unique: true);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropIndex(
                name: "IX_Vistorias_DenunciaId_NumeroVistoria",
                table: "Vistorias");

            migrationBuilder.CreateIndex(
                name: "IX_Vistorias_DenunciaId",
                table: "Vistorias",
                column: "DenunciaId");
        }
    }
}
