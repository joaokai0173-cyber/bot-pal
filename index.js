const { 
  Client, GatewayIntentBits, Partials,
  ModalBuilder, TextInputBuilder, TextInputStyle, ActionRowBuilder,
  EmbedBuilder, SlashCommandBuilder, ButtonBuilder, ButtonStyle
} = require('discord.js');

require('dotenv').config();

// === CONFIGURAÇÃO DE CANAIS E ROLES ===
const COMMANDS_CHANNEL_ID = '1474459912536064020'; // #commands
const FREE_AGENCY_CHANNEL_ID = '1474460168929677545'; // #free-agency
const TRANSACTIONS_CHANNEL_ID = '1474460210822385684'; // #transactions
const PINGS_CHANNEL_ID = '1477399078332534895'; // canal de reaction roles

const MANAGER_D1_ROLE = '1474459334879481868';
const MANAGER_D2_ROLE = '1474459324033007718';
const OWNER_ID = '714207774313283617';

const TIMES = {
  // DIVISÃO 1
  '1476688548567580775': 'Flamengo',
  '1474459120798273763': 'Palmeiras',
  '1474459269821763777': 'Boca Junior',
  '1474459259373748384': 'Colo Colo',
  '1474459248539996303': 'Grêmio',
  '1474459225148362924': 'Penarol',
  '1474459236514926593': 'Atlético Mineiro',
  '1474459214758940702': 'River Plate',
  // DIVISÃO 2
  '1474459203295776951': 'Fluminense',
  '1474459192877256784': 'Del Valle',
  '1474459182265798657': 'Nacional',
  '1474459165689647224': 'Corinthians',
  '1474459144307347710': 'Cruzeiro',
  '1474459109515591721': 'Liga de Quito',
  '1474459133825650811': 'Internacional',
  '1474459155032182855': 'Barcelona SC'
};

// === CARGOS POR REAÇÃO ===
const ROLES = {
  '⚽': '1477402850769506434', // ⚽PING | SCRIM
  '📸': '1474459099369308447', // 📸 PING | MEDIA
  '💢': '1477403357349150770', // 💢 PING | MATCH
  '⭐': '1477403717736337438'  // ⭐ PING | SEGUND
};

// Emoji troféu
const LEAGUE_EMOJI = '🏆';

// === CLIENT ===
const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildMembers,
    GatewayIntentBits.GuildMessages,
    GatewayIntentBits.MessageContent,
    GatewayIntentBits.GuildMessageReactions
  ],
  partials: [Partials.Message, Partials.Channel, Partials.Reaction]
});

// === STATUS ONLINE ===
client.once('ready', async () => {
  console.log(`Bot online como ${client.user.tag}!`);

  const canais = [FREE_AGENCY_CHANNEL_ID, TRANSACTIONS_CHANNEL_ID];
  for (const channelId of canais) {
    try {
      const canal = await client.channels.fetch(channelId);
      if (!canal || !canal.isTextBased()) {
        console.warn(`Canal ${channelId} não encontrado ou bot sem acesso.`);
        continue;
      }
      await canal.send('PAL | |BOT STATUS: ONLINE PARA USAR COMANDOS ✅');
    } catch (err) {
      console.error(`Não foi possível enviar status para o canal ${channelId}:`, err);
    }
  }
});

// === REAÇÕES ===
client.on('messageReactionAdd', async (reaction, user) => {
  if (user.bot) return;
  if (reaction.partial) await reaction.fetch();
  const member = reaction.message.guild.members.cache.get(user.id);

  if (ROLES[reaction.emoji.name]) {
    await member.roles.add(ROLES[reaction.emoji.name]);
    return;
  }

  reaction.users.remove(user.id);
});

client.on('messageReactionRemove', async (reaction, user) => {
  if (user.bot) return;
  if (reaction.partial) await reaction.fetch();
  const member = reaction.message.guild.members.cache.get(user.id);

  if (ROLES[reaction.emoji.name]) {
    await member.roles.remove(ROLES[reaction.emoji.name]);
  }
});

// === INTERAÇÕES ===
client.on('interactionCreate', async interaction => {

  if (interaction.isChatInputCommand()) {

    // ===== FREE AGENTS =====
    if (interaction.commandName === 'free-agents') {
      if (interaction.channel.id !== COMMANDS_CHANNEL_ID)
        return interaction.reply({ content: '❌ Use apenas no canal #commands.', ephemeral: true });

      const modal = new ModalBuilder()
        .setCustomId('freeAgentModal')
        .setTitle('Preencher Perfil');

      const posicao = new TextInputBuilder()
        .setCustomId('posicao')
        .setLabel('Qual sua posição?')
        .setStyle(TextInputStyle.Short)
        .setRequired(true);

      const experiencia = new TextInputBuilder()
        .setCustomId('experiencia')
        .setLabel('Qual sua experiência?')
        .setStyle(TextInputStyle.Short)
        .setRequired(true);

      const sobre = new TextInputBuilder()
        .setCustomId('sobre')
        .setLabel('Fale sobre você')
        .setStyle(TextInputStyle.Paragraph)
        .setRequired(true);

      modal.addComponents(
        new ActionRowBuilder().addComponents(posicao),
        new ActionRowBuilder().addComponents(experiencia),
        new ActionRowBuilder().addComponents(sobre)
      );

      await interaction.showModal(modal);
    }

    // ===== CONTRACT =====
    if (interaction.commandName === 'contract') {
      if (interaction.channel.id !== TRANSACTIONS_CHANNEL_ID)
        return interaction.reply({ content: '❌ Use apenas no canal #transactions.', ephemeral: true });

      const isManagerD1 = interaction.member.roles.cache.has(MANAGER_D1_ROLE);
      const isManagerD2 = interaction.member.roles.cache.has(MANAGER_D2_ROLE);
      if (!isManagerD1 && !isManagerD2)
        return interaction.reply({ content: '❌ Apenas Managers podem enviar contratos.', ephemeral: true });

      const managerTeamRole = interaction.member.roles.cache.find(role => TIMES[role.id]);
      if (!managerTeamRole)
        return interaction.reply({ content: '❌ Você é manager mas não possui cargo de time.', ephemeral: true });

      const teamName = TIMES[managerTeamRole.id];
      const target = interaction.options.getUser('jogador');
      const member = interaction.guild.members.cache.get(target.id);

      if (member.roles.cache.some(r => Object.keys(TIMES).includes(r.id)))
        return interaction.reply({ content: '❌ Este jogador já possui contrato ativo.', ephemeral: true });

      const embed = new EmbedBuilder()
        .setColor('Green')
        .setTitle('📜 CONTRATO OFICIAL - PAL')
        .setDescription(`🏆 **Time:** ${teamName}\n👤 **Manager:** ${interaction.user}\n📝 **Jogador:** ${target}\n\n${target}, você aceita jogar pelo **${teamName}**?`)
        .setThumbnail('https://cdn.discordapp.com/attachments/1474459970710933658/1474952426368012483/PAL.png')
        .setFooter({ text: 'PAL League' });

      const row = new ActionRowBuilder().addComponents(
        new ButtonBuilder()
          .setCustomId(`accept_${target.id}_${managerTeamRole.id}`)
          .setLabel('Aceitar')
          .setStyle(ButtonStyle.Success),
        new ButtonBuilder()
          .setCustomId(`reject_${target.id}`)
          .setLabel('Recusar')
          .setStyle(ButtonStyle.Danger)
      );

      await interaction.reply({ embeds: [embed], components: [row] });
    }

    // ===== RELEASE =====
    if (interaction.commandName === 'release') {
      if (interaction.channel.id !== TRANSACTIONS_CHANNEL_ID)
        return interaction.reply({ content: '❌ Use apenas no canal #transactions.', ephemeral: true });

      const isManager = interaction.member.roles.cache.has(MANAGER_D1_ROLE) || interaction.member.roles.cache.has(MANAGER_D2_ROLE);
      if (!isManager)
        return interaction.reply({ content: '❌ Apenas Managers podem dispensar.', ephemeral: true });

      const managerTeamRole = interaction.member.roles.cache.find(role => TIMES[role.id]);
      if (!managerTeamRole)
        return interaction.reply({ content: '❌ Você não possui um cargo de time válido.', ephemeral: true });

      const target = interaction.options.getUser('jogador');
      const member = interaction.guild.members.cache.get(target.id);

      if (!member.roles.cache.has(managerTeamRole.id))
        return interaction.reply({ content: '❌ Esse jogador não pertence ao seu time.', ephemeral: true });

      await member.roles.remove(managerTeamRole.id);
      await interaction.reply(`🚫 ${target} foi dispensado do ${TIMES[managerTeamRole.id]}.`);
    }

    // ===== SHUTDOWN =====
    if (interaction.commandName === 'shutdown') {
      if (interaction.user.id !== OWNER_ID)
        return interaction.reply({ content: '❌ Apenas o dono do bot pode desligá-lo.', ephemeral: true });

      // Responde imediatamente
      await interaction.reply('⚠️ Bot desligando... enviando status OFFLINE.');

      // Envia OFFLINE sem travar interação
      const canais = [FREE_AGENCY_CHANNEL_ID, TRANSACTIONS_CHANNEL_ID];
      canais.forEach(async (channelId) => {
        try {
          const canal = await client.channels.fetch(channelId);
          if (canal && canal.isTextBased()) await canal.send('PAL | |BOT STATUS: OFFLINE ❌');
        } catch (err) {
          console.error(`Não foi possível enviar status OFFLINE para ${channelId}:`, err);
        }
      });

      // Fecha após 1s
      setTimeout(() => {
        client.destroy();
        process.exit(0);
      }, 1000);
    }
  }

  // ===== BOTÕES CONTRACT =====
  if (interaction.isButton()) {
    const parts = interaction.customId.split('_');
    const action = parts[0];
    const userId = parts[1];

    if (interaction.user.id !== userId)
      return interaction.reply({ content: '❌ Apenas o jogador pode responder ao contrato.', ephemeral: true });

    const member = interaction.guild.members.cache.get(userId);

    if (action === 'accept') {
      const teamRoleId = parts[2];
      await member.roles.add(teamRoleId);
      await interaction.update({ content: '✅ Contrato aceito! Bem-vindo ao time!', embeds: [], components: [] });
    }

    if (action === 'reject') {
      await interaction.update({ content: '❌ Contrato recusado.', embeds: [], components: [] });
    }
  }

  // ===== MODAL FREE AGENT =====
  if (interaction.isModalSubmit() && interaction.customId === 'freeAgentModal') {
    const posicao = interaction.fields.getTextInputValue('posicao');
    const experiencia = interaction.fields.getTextInputValue('experiencia');
    const sobre = interaction.fields.getTextInputValue('sobre');

    const canal = interaction.guild.channels.cache.get(FREE_AGENCY_CHANNEL_ID);
    if (!canal) return interaction.reply({ content: '❌ Canal #free-agency não encontrado.', ephemeral: true });

    const embed = new EmbedBuilder()
      .setColor('#5865F2')
      .setTitle('🎯 Jogador Disponível')
      .setThumbnail('https://cdn.discordapp.com/attachments/1474459970710933658/1474952426368012483/PAL.png')
      .addFields(
        { name: '👤 Jogador', value: `${interaction.user}`, inline: false },
        { name: '⚽ Posição', value: posicao, inline: false },
        { name: '📜 Experiência', value: experiencia, inline: false },
        { name: '📝 Sobre Mim', value: sobre, inline: false }
      )
      .setTimestamp();

    await canal.send({ embeds: [embed] });
    await interaction.reply({ content: '✅ Seu perfil foi enviado para #free-agency!', ephemeral: true });
  }
});

// === LOGIN ===
client.login(process.env.TOKEN);