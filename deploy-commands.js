const { REST, Routes, SlashCommandBuilder } = require('discord.js');
require('dotenv').config();

const CLIENT_ID = process.env.CLIENT_ID;
const GUILD_ID = process.env.GUILD_ID;

const commands = [
    new SlashCommandBuilder()
        .setName('free-agents')
        .setDescription('Enviar seu perfil para free-agency'),

    new SlashCommandBuilder()
        .setName('contract')
        .setDescription('Enviar contrato para um jogador')
        .addUserOption(option =>
            option.setName('jogador')
                .setDescription('Jogador que receberá o contrato')
                .setRequired(true)
        ),

    new SlashCommandBuilder()
        .setName('release')
        .setDescription('Dispensar jogador do seu time')
        .addUserOption(option =>
            option.setName('jogador')
                .setDescription('Jogador que será dispensado')
                .setRequired(true)
        ),

    new SlashCommandBuilder()
        .setName('shutdown')
        .setDescription('Desligar o bot (apenas dono)')
];

const rest = new REST({ version: '10' }).setToken(process.env.TOKEN);

(async () => {
    try {
        console.log('🚀 Registrando comandos...');
        await rest.put(
            Routes.applicationGuildCommands(CLIENT_ID, GUILD_ID),
            { body: commands.map(cmd => cmd.toJSON()) }
        );
        console.log('✅ Comandos registrados com sucesso!');
    } catch (error) {
        console.error(error);
    }
})();