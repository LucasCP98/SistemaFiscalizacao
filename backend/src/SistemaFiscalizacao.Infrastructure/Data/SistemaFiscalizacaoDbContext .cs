
using Microsoft.EntityFrameworkCore;
using SistemaFiscalizacao.Domain.Entities;

namespace SistemaFiscalizacao.Infrastructure.Data
{
    public class SistemaFiscalizacaoDbContext : DbContext
    {
        public SistemaFiscalizacaoDbContext(DbContextOptions<SistemaFiscalizacaoDbContext> options)
            : base(options)
        {
        }

        public DbSet<Denuncia> Denuncias { get; set; }
        public DbSet<Vistoria> Vistorias { get; set; }
        public DbSet<Notificacao> Notificacoes { get; set; }
        public DbSet<Regularizacao> Regularizacoes { get; set; }
        public DbSet<ProcessoInfracao> ProcessosInfracao { get; set; }
        public DbSet<Multa> Multas { get; set; }
        public DbSet<Recurso> Recursos { get; set; }
        public DbSet<Pagamento> Pagamentos { get; set; }

        protected override void OnModelCreating(ModelBuilder modelBuilder)
        {
            base.OnModelCreating(modelBuilder);

            // Vistoria -> Denuncia (1:N)
            modelBuilder.Entity<Vistoria>()
                .HasOne(v => v.Denuncia)
                .WithMany()
                .HasForeignKey(v => v.DenunciaId)
                .OnDelete(DeleteBehavior.Restrict);

            // Índice único: número de vistoria por denúncia
            modelBuilder.Entity<Vistoria>()
                .HasIndex(v => new { v.DenunciaId, v.NumeroVistoria })
                .IsUnique();

            // Notificacao -> Denuncia (1:N)
            modelBuilder.Entity<Notificacao>()
                .HasOne(n => n.Denuncia)
                .WithMany()
                .HasForeignKey(n => n.DenunciaId)
                .OnDelete(DeleteBehavior.Restrict);

            // Notificacao -> Vistoria (1:1)
            modelBuilder.Entity<Notificacao>()
                .HasOne(n => n.Vistoria)
                .WithMany()
                .HasForeignKey(n => n.VistoriaId)
                .OnDelete(DeleteBehavior.Restrict);

            // Índice único: uma notificação por vistoria
            modelBuilder.Entity<Notificacao>()
                .HasIndex(n => n.VistoriaId)
                .IsUnique();

            // Regularizacao -> Notificacao (1:1)
            modelBuilder.Entity<Regularizacao>()
                .HasOne(r => r.Notificacao)
                .WithMany()
                .HasForeignKey(r => r.NotificacaoId)
                .OnDelete(DeleteBehavior.Restrict);

            // Índice único: uma regularização por notificação
            modelBuilder.Entity<Regularizacao>()
                .HasIndex(r => r.NotificacaoId)
                .IsUnique();

            // ProcessoInfracao -> Denuncia (1:1)
            modelBuilder.Entity<ProcessoInfracao>()
                .HasOne(p => p.Denuncia)
                .WithMany()
                .HasForeignKey(p => p.DenunciaId)
                .OnDelete(DeleteBehavior.Restrict);

            // ProcessoInfracao -> Vistoria (N:1)
            modelBuilder.Entity<ProcessoInfracao>()
                .HasOne(p => p.Vistoria)
                .WithMany()
                .HasForeignKey(p => p.VistoriaId)
                .OnDelete(DeleteBehavior.Restrict);

            // Índice único: um processo de infração por denúncia
            modelBuilder.Entity<ProcessoInfracao>()
                .HasIndex(p => p.DenunciaId)
                .IsUnique();

            modelBuilder.Entity<ProcessoInfracao>()
                .Property(p => p.ValorMulta)
                .HasPrecision(18, 2);

            // Multa -> ProcessoInfracao (1:1)
            modelBuilder.Entity<Multa>()
                .HasOne(m => m.ProcessoInfracao)
                .WithOne(p => p.Multa)
                .HasForeignKey<Multa>(m => m.ProcessoInfracaoId)
                .OnDelete(DeleteBehavior.Restrict);

            modelBuilder.Entity<Multa>()
                .Property(m => m.Valor)
                .HasPrecision(18, 2);

            modelBuilder.Entity<Multa>()
                .Property(m => m.ValorMinimo)
                .HasPrecision(18, 2);

            modelBuilder.Entity<Multa>()
                .Property(m => m.ValorMaximo)
                .HasPrecision(18, 2);

            // Recurso -> ProcessoInfracao (1:N)
            modelBuilder.Entity<Recurso>()
                .HasOne(r => r.ProcessoInfracao)
                .WithMany(p => p.Recursos)
                .HasForeignKey(r => r.ProcessoInfracaoId)
                .OnDelete(DeleteBehavior.Restrict);

            // Pagamento -> ProcessoInfracao (1:1)
            modelBuilder.Entity<Pagamento>()
                .HasOne(p => p.ProcessoInfracao)
                .WithOne(p => p.Pagamento)
                .HasForeignKey<Pagamento>(p => p.ProcessoInfracaoId)
                .OnDelete(DeleteBehavior.Restrict);

            modelBuilder.Entity<Pagamento>()
                .Property(p => p.ValorPago)
                .HasPrecision(18, 2);
        }
    }
}
