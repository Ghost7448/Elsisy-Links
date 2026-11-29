import "dotenv/config";
import {
  Client,
  GatewayIntentBits,
  EmbedBuilder,
  ActionRowBuilder,
  ButtonBuilder,
  ButtonStyle,
  SlashCommandBuilder,
  REST,
  Routes,
  Events
} from "discord.js";

// ==================== CONFIG ====================
const TOKEN = process.env.DISCORD_TOKEN;
const CLIENT_ID = process.env.CLIENT_ID;
const GUILD_ID = process.env.GUILD_ID; // اختياري: للتسجيل الفوري داخل سيرفر واحد

const EMBED_COLOR = 0x8B0000; // أحمر غامق
const BANNER_URL = "https://cdn.discordapp.com/attachments/1469082883498184899/1576291443205480508/file_000000000eb8821085b6a371a2407c35.png?ex=6b0db4ce&is=6b0c634e&hm=2dd813efbbfc6c12a3871404ee7455c9d2528c966eac2050c51d57d54a7578050&";

const LINKS = [
  {
    label: "WhatsApp",
    emoji: "<:WhatsApp:1530263095321169920>",
    url: "https://whatsapp.com/channel/0029VbCGzRv2f3EPZMMgAi3o"
  },
  {
    label: "Kick",
    emoji: "<:Kick:1529200674783629433>",
    url: "https://kick.com/elsisyy"
  },
  {
    label: "TikTok",
    emoji: "<:TikTok:1529200599298740295>",
    url: "https://www.tiktok.com/@_elsisy1"
  },
  {
    label: "YouTube",
    emoji: "<:YouTube:1529200742441811998>",
    url: "https://youtube.com/@elsisyy"
  },
  {
    label: "Snapchat",
    emoji: "<:Snap:1576654684134047764>",
    url: "https://www.snapchat.com/add/abdelrahmanwr?share_id=qZ_prlY2Btk&locale=en-US"
  }
];

// ==================== SLASH COMMAND DEPLOY ====================
async function deployCommands() {
  if (!TOKEN || !CLIENT_ID) {
    console.error("لازم تحط DISCORD_TOKEN و CLIENT_ID في ملف .env");
    process.exit(1);
  }

  const command = new SlashCommandBuilder()
    .setName("links")
    .setDescription("عرض روابط السوشيال ميديا");

  const rest = new REST({ version: "10" }).setToken(TOKEN);

  try {
    if (GUILD_ID) {
      await rest.put(Routes.applicationGuildCommands(CLIENT_ID, GUILD_ID), {
        body: [command.toJSON()]
      });
      console.log("✅ تم تسجيل أمر /links في السيرفر المحدد.");
    } else {
      await rest.put(Routes.applicationCommands(CLIENT_ID), {
        body: [command.toJSON()]
      });
      console.log("✅ تم تسجيل أمر /links عالميًا. قد يستغرق ظهوره بعض الوقت.");
    }
  } catch (error) {
    console.error("❌ فشل تسجيل الأمر:", error);
    process.exit(1);
  }
}

// ==================== DISCORD CLIENT ====================
const client = new Client({
  intents: [GatewayIntentBits.Guilds]
});

client.once(Events.ClientReady, (readyClient) => {
  console.log(`🤖 Bot is online as ${readyClient.user.tag}`);
});

client.on(Events.InteractionCreate, async (interaction) => {
  if (!interaction.isChatInputCommand() || interaction.commandName !== "links") return;

  const embed = new EmbedBuilder()
    .setColor(EMBED_COLOR)
    .setTitle("🔗 Elsisy Community | Official Links")
    .setDescription(`# 🌐 جميع روابط Elsisy Community
**
مرحبًا بك في الصفحة الرسمية الخاصة بروابط Elsisy Community.

يمكنك الوصول إلى جميع صفحاتنا الرسمية من خلال الأزرار الموجودة بالأسفل.
**
━━━━━━━━━━━━━━━━━━━━━━━
> 💛 تابعنا على جميع منصاتنا ليصلك كل جديد أول بأول.
━━━━━━━━━━━━━━━━━━━━━━━`)
    .setImage(BANNER_URL)
    .setFooter({ text: "Elsisy Community • Official Links" });

  const row = new ActionRowBuilder();
  for (const item of LINKS) {
    row.addComponents(
      new ButtonBuilder()
        .setLabel(item.label)
        .setEmoji(item.emoji)
        .setStyle(ButtonStyle.Link)
        .setURL(item.url)
    );
  }

  try {
    await interaction.reply({
      embeds: [embed],
      components: [row]
    });
  } catch (error) {
    console.error("❌ تعذر إرسال رسالة الروابط:", error);
    if (interaction.isRepliable() && !interaction.replied) {
      await interaction.reply({
        content: "حصلت مشكلة أثناء إرسال رسالة الروابط. راجع صلاحيات البوت والـ logs.",
        ephemeral: true
      }).catch(() => {});
    }
  }
});

// ==================== START ====================
await deployCommands();
client.login(TOKEN);
