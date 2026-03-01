const { 
    SlashCommandBuilder, 
    EmbedBuilder, 
    ActionRowBuilder, 
    ButtonBuilder, 
    ButtonStyle 
} = require('discord.js');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('free-agents')
        .setDescription('Criar perfil de jogador disponível'),

    async execute(interaction) {

        await interaction.deferReply({ ephemeral: true });

        try {

            const canal = await interaction.guild.channels.fetch('1474460168929677545');

            if (!canal) {
                return interaction.editReply('❌ Canal não encontrado.');
            }

            const embed = new EmbedBuilder()
                .setColor('#5865F2')
                .setTitle('🎯 Jogador Disponível')
                .setThumbnail('https://cdn.discordapp.com/attachments/1474459970710933658/1474952426368012483/PAL.png')
                .addFields(
                    { name: '👤 Jogador', value: `${interaction.user}`, inline: false },
                    { name: '⚽ Posição', value: '-', inline: false },
                    { name: '📜 Experiência', value: '-', inline: false },
                    { name: '📝 Sobre Mim', value: '-', inline: false }
                )
                .setTimestamp();

            const row = new ActionRowBuilder().addComponents(
                new ButtonBuilder()
                    .setCustomId('preencher_free_agent')
                    .setLabel('Preencher Informações')
                    .setEmoji('📝')
                    .setStyle(ButtonStyle.Primary)
            );

            await canal.send({
                embeds: [embed],
                components: [row]
            });

            await interaction.editReply('✅ Seu perfil foi enviado para #free-agency!');

        } catch (error) {
            console.error(error);
            await interaction.editReply('❌ Erro ao enviar para o canal. Verifique permissões do bot.');
        }
    }
};