const shakyData = {
    // Poems and quotes mapped with authors and predefined style attributes
    poems: [
        // ==========================================
        // 💖 [Super Lucky Series] - Eastern Classics & Destiny
        // ==========================================
        { text: "I shall seek my sole soulmate in the vast sea of humanity; if I find them, it is my fortune; if not, it is my fate.", author: "Xu Zhimo", style: "Super Lucky" },
        { text: "You are the blooming of trees, the swallows whispering among the beams. You are love, warmth, and hope. You are the April of this world!", author: "Lin Huiyin", style: "Super Lucky" },
        { text: "Through life or death, however separated, to you I pledge my word. I hold your hand, and with you I will grow old.", author: "Book of Songs", style: "Super Lucky" },
        { text: "May I win a heart completely devoted to me, to stay together until our hair turns white.", author: "Zhuo Wenjun", style: "Super Lucky" },
        { text: "I only wish your heart is like mine, then I shall not let down your deep longing.", author: "Li Zhiyi", style: "Super Lucky" },
        { text: "Without the colorful wings of a phoenix to fly together, our hearts are linked by a single thread of magic.", author: "Li Shangyin", style: "Super Lucky" },
        { text: "If love between both sides can last for aye, why need they stay together night and day?", author: "Qin Guan", style: "Super Lucky" },
        { text: "Of the three thousand rivers in the world, I drink from only one.", author: "Dream of the Red Chamber", style: "Super Lucky" },
        { text: "Dice of exquisite bone inlaid with red beans; do you know my yearning has pierced to the bone?", author: "Wen Tingyun", style: "Super Lucky" },
        { text: "Enter my door of longing, and you will know the bitterness of my yearning.", author: "Li Bai", style: "Super Lucky" },
        { text: "I love you, not only for what you are, but for what I am when I am with you.", author: "Roy Croft", style: "Super Lucky" },
        { text: "If my love for you had a weight, it would probably tilt the entire universe.", author: "Paanz's Romantic Universe", style: "Super Lucky" },
        { text: "You are the destination I must reach, even if I cross ten thousand rivers and mountains.", author: "Paanz's Romantic Universe", style: "Super Lucky" },

        // ==========================================
        // 🌍 [Super Lucky Series] - Western Classic Romance
        // ==========================================
        { text: "You have bewitched me, body and soul, and I love, I love, I love you.", author: "Jane Austen", style: "Super Lucky" },
        { text: "Whatever our souls are made of, his and mine are the same.", author: "Emily Brontë", style: "Super Lucky" },
        { text: "We loved with a love that was more than love.", author: "Edgar Allan Poe", style: "Super Lucky" },
        { text: "Doubt thou the stars are fire; Doubt that the sun doth move; Doubt truth to be a liar; But never doubt I love.", author: "William Shakespeare", style: "Super Lucky" },
        { text: "To love or have loved, that is enough. Ask nothing further. There is no other pearl to be found in the dark folds of life.", author: "Victor Hugo", style: "Super Lucky" },

        // ==========================================
        // ✨ [Good Vibes Series] - Sweet Daily Life & Western Quotes
        // ==========================================
        { text: "I'm already looking forward to winter, not for the snow, but for the excuse to confidently stuff my hands into your pockets.", author: "Someone Afraid of the Cold", style: "Good Vibes" },
        { text: "The moon is beautiful, isn't it?", author: "Natsume Sōseki", style: "Good Vibes" },
        { text: "Wanted to buy you flowers, but the corner shop was closed, and my missing you is so real.", author: "Anonymous", style: "Good Vibes" },
        { text: "My heart is a peanut, planted in the dirt by you. Once it sprouts, it can't be pulled out.", author: "Unknown Farmer", style: "Good Vibes" },
        { text: "My crush on you is like a weather forecast—changing abruptly, but always revolving around you.", author: "Paanz's Observation Diary", style: "Good Vibes" },
        { text: "When I don't see you, my heart grows weeds; when I do, it blooms with flowers.", author: "Anonymous", style: "Good Vibes" },
        { text: "You are the sparkling light in my ordinary days.", author: "Anonymous", style: "Good Vibes" },
        { text: "Even if the whole world is soaked in heavy rain, I will hold up a leak-proof umbrella for you.", author: "Romantic Umbrella Maker", style: "Good Vibes" },
        { text: "I have no special hobbies, except liking you a little more every day.", author: "Anonymous", style: "Good Vibes" },
        { text: "There is too much uncertainty in this world, but my liking for you is absolutely certain.", author: "Paanz", style: "Good Vibes" },
        { text: "Since meeting you, the corners of my mouth turn up even when I'm spacing out.", author: "Anonymous", style: "Good Vibes" },
        { text: "If missing you made a sound, you would be deafened by me right now.", author: "Paanz", style: "Good Vibes" },
        { text: "We were together. I forget the rest.", author: "Walt Whitman", style: "Good Vibes" },
        { text: "I love you the more in that I believe you had liked me for my own sake and for nothing else.", author: "John Keats", style: "Good Vibes" },
        { text: "If you live to be a hundred, I want to live to be a hundred minus one day so I never have to live without you.", author: "A.A. Milne", style: "Good Vibes" },
        { text: "I love you, and that's the beginning and end of everything.", author: "F. Scott Fitzgerald", style: "Good Vibes" },
        { text: "How do I love thee? Let me count the ways.", author: "Elizabeth B. Browning", style: "Good Vibes" },

        // ==========================================
        // 🤪 [Paanz Chaos Series] - Funny / Domineering / Cute Puns
        // ==========================================
        { text: "Do you know the difference between you and the stars? The stars are in the sky, and you are in my heart.", author: "Paanz", style: "Paanz Chaos" },
        { text: "I'll give you two choices: 1. You like me. 2. I like you. Pick one.", author: "Paanz", style: "Paanz Chaos" },
        { text: "You are the uncatchable bug in my life, but I can't bear to debug you.", author: "Paanz", style: "Paanz Chaos" },
        { text: "My love for you is like the boba in bubble tea: sweet, sticky, and seemingly endless.", author: "Paanz", style: "Paanz Chaos" },
        { text: "Are you a carbonated drink? Why does my heart happily bubble up whenever I see you?", author: "Paanz", style: "Paanz Chaos" },
        { text: "I suspect you're a book. Otherwise, why do you make me want to sleep the more I look at... wait no, I mean the more I look, the more enchanted I get!", author: "Paanz", style: "Paanz Chaos" },
        { text: "My hard drive is huge, but my heart only has enough space for your file, and no compression is allowed.", author: "Tsundere Engineer", style: "Paanz Chaos" },
        { text: "Did you gain weight recently? Then why are you getting heavier in my heart?", author: "Paanz", style: "Paanz Chaos" },
        { text: "The fortune teller said I lack water in my destiny, but after meeting you, I've been incredibly seasick (lovesick).", author: "Paanz", style: "Paanz Chaos" },
        { text: "Let's play Red Light, Green Light! Never mind, I lost, because my heart starts racing the moment I see you.", author: "Paanz", style: "Paanz Chaos" },
        { text: "Can you help me fall? Fall where? Fall in love with me.", author: "Paanz", style: "Paanz Chaos" },
        { text: "I have a terrible sense of direction, but the most certain path in my life is the one leading to you.", author: "Paanz", style: "Paanz Chaos" },
        { text: "Don't ask me why I'm always looking at you. My line of sight has been force-bound to you.", author: "Paanz", style: "Paanz Chaos" },
        { text: "They say staying up late is bad for health, but I just want to brew the dark night into romance for you.", author: "Paanz", style: "Paanz Chaos" },
        { text: "If you were a cute kitty, I would willingly be the pooper scooper whose behavior is operantly conditioned by you every day.", author: "Pro Pooper Scooper", style: "Paanz Chaos" },
        
        // ==========================================
        // 💌 [Zhu Shenghao Series] - Top Tier Love Letters
        // ==========================================
        { text: "Waking up, I feel I love you very much.", author: "Zhu Shenghao", style: "Good Vibes" },
        { text: "Don't worry about the coming of old age; you will surely be very cute when you are old.", author: "Zhu Shenghao", style: "Good Vibes" },
        { text: "I love you perhaps for no specific reason. The main reason is probably that you perfectly suit my tastes.", author: "Zhu Shenghao", style: "Good Vibes" },
        { text: "I am, I am a Paanz supremacist.", author: "Paanz Fan", style: "Paanz Chaos" },
        { text: "We are both superfluous people in this world, but at least to each other, we are the most important people in the world.", author: "Zhu Shenghao", style: "Super Lucky" },
        { text: "How wonderful it would be if there were only the two of us in the world; I would definitely bully you until you couldn't even cry.", author: "Zhu Shenghao", style: "Paanz Chaos" },
        { text: "Day by day I understand your ordinariness, yet day by day I love you more deeply.", author: "Zhu Shenghao", style: "Good Vibes" }
    ],
    
    // ==========================================
    // 📷 Soul Tokens (Items) - 35 items
    // ==========================================
    items: [
        // Romantic / Artsy
        "Yellowed film camera", "Two tickets to Paris", "First snow music box", "Dried flower in a book", "Unsent handwritten letter", 
        "Engraved silver pocket watch", "Faded black-and-white photo", "Glass bottle holding the starry sky", "Seashell from a summer beach", "Vintage cassette Walkman", 
        "Diary filled with your name", "Mug with a lipstick mark", "Pocket watch stopped at 2 AM", "A snippet of red yarn", "Postcard without an address",
        
        // Sweet / Daily Life
        "Two half-sugar, light-ice boba teas", "Hoodie that smells like you", "3 AM convenience store receipt", "Two umbrellas leaning together", "Finished 1000-piece puzzle",
        "Piping hot red bean wheel cake", "Ugly-cute bear from a claw machine", "Last bite of cake saved in the fridge", "Movie ticket stubs for two", "Pair of spare keys",
        
        // Chaos / Funny
        "Half-eaten tuna rice ball", "Netflix account with forgotten password", "Washed-up tissue in pocket", "Hopelessly tangled wired earphones", "An ex's wedding invitation", 
        "Fries box with only one fry left", "Dead power bank", "The forever missing other sock", "Remote control lost in the sofa gap", "Wrong flavor cat food"
    ],    
    
    // ==========================================
    // 🎨 Exclusive Halos (Colors) - 30 items
    // ==========================================
    colors: [
        // Premium Romantic Colors
        "Morandi Pink", "Deep Burgundy", "Misty Grey Blue", "Dawn Gold", "First Snow Apricot", 
        "Starry Silver Grey", "Dawn Rose", "Twilight Champagne", "Aurora Mint", "Rainy Celadon", 
        "Moonlight Silver", "Morning Mist Lotus", "Glacier Clear Blue", "Amber Caramel", "Falling Sakura Pink", 
        "Iris Violet", "Deep Sea Azure", "Vanilla Cream", "Tipsy Cherry", "Sunset Orange Glow",
        
        // Paanz Chaos Fun Colors
        "Cyberpunk Neon", "Post-Work Dead Ash", "Monday Blues", "All-Nighter Dark Circles", "Blue Screen Static White", 
        "Just-Woke-Up Blank Grey", "Stock Crash Leek Green", "Caffeine Overdose Caramel Brown", "Boss's Empty Promises Transparent", "Forgot-to-Save Despair Black"
    ],
    
    // ==========================================
    // 🌸 Flower Meanings (Flowers) - 30 items
    // ==========================================
    flowers: [
        // Sentimental
        "Eternal Promise", "Silent Waiting", "Thrill of First Love", "Restrained and Deep Love", "Looking Forward to Reunion", 
        "Fervent and Unique Soul", "Gentle Persistence", "Unconditional Preference", "Yearning Across Time", "Destined Encounter",
        
        // Good Luck
        "Love Around the Corner", "Go Buy a Lottery Ticket", "Good Luck is Coming", "Natural Heartthrob Aura", "Even the Wind Embraces You", 
        "Good Day to Confess", "So Sweet it Attracts Ants", "The Confident Favored One", "Eyes Only for You", "Your Exclusive Safe Haven",
        
        // Chaos
        "Not Good to Go Out Today", "Wait Another 500 Years", "You Cut Off All Your Romances", "Your Love is Like Wi-Fi (Unstable)", "Destiny of the Lovesick", 
        "Your Red Thread Knitted a Sweater", "Fate is Still Lost", "Wake Up, You Have No Partner", "Time to Visit the Matchmaker God", "Boss Wants You Back for Overtime"
    ],

    // ==========================================
    // 🔢 Destined Numbers (Numbers) - 30 items
    // ==========================================
    numbers: [
        // Romantic / Puns (Kept as numbers for mystery, universally understood as codes)
        "520", "1314", "3344", "0920", "2099", "0456", "7758", "8013", "5201314", "0777",
        
        // Mysticism / Angel Numbers
        "1111", "2222", "3333", "4444", "5555", "7777", "8888", "9999", "0000", "3.14159",
        
        // Chaos / Reality Codes
        "404 Not Found", "0800-092-000", "16888", "996", "250", "9453", "87", "7414", "23:59", "0.001%"
    ],

    // 52 Languages
    languages: [
        { name: 'Taiwanese', code: 'nan-TW', text: '哇愛哩', flag: '🍠' },
        { name: 'Chinese', code: 'zh-TW', text: '我愛你', flag: '🇹🇼' },
        { name: 'Cantonese', code: 'yue', text: '我愛你', flag: '🇭🇰' },
        { name: 'Japanese', code: 'ja', text: '愛してる', flag: '🇯🇵' },
        { name: 'Korean', code: 'ko', text: '사랑해', flag: '🇰🇷' },
        { name: 'Thai', code: 'th', text: 'ฉันรักเธอ', flag: '🇹🇭' },
        { name: 'Vietnamese', code: 'vi', text: 'Tôi yêu bạn', flag: '🇻🇳' },
        { name: 'Indonesian', code: 'id', text: 'Aku cinta kamu', flag: '🇮🇩' },
        { name: 'Malay', code: 'ms', text: 'Saya cintakan mu', flag: '🇲🇾' },
        { name: 'Filipino', code: 'tl', text: 'Mahal kita', flag: '🇵🇭' },
        { name: 'Khmer', code: 'km', text: 'ខ្ញុំ​ស្រលាញ់​អ្នក', flag: '🇰🇭' },
        { name: 'Burmese', code: 'my', text: 'ငါမင်းကိုချစ်တယ်', flag: '🇲🇲' },
        { name: 'Nepali', code: 'ne', text: 'म तिमीलाई माया गर्छु', flag: '🇳🇵' },
        { name: 'Sinhala', code: 'si', text: 'මම ඔයාට ආදරෙයි', flag: '🇱🇰' },
        { name: 'English', code: 'en', text: 'I love you', flag: '🇬🇧' },
        { name: 'French', code: 'fr', text: "Je t'aime", flag: '🇫🇷' },
        { name: 'German', code: 'de', text: 'Ich liebe dich', flag: '🇩🇪' },
        { name: 'Italian', code: 'it', text: 'Ti amo', flag: '🇮🇹' },
        { name: 'Spanish', code: 'es', text: 'Te amo', flag: '🇪🇸' },
        { name: 'Portuguese', code: 'pt', text: 'Eu te amo', flag: '🇵🇹' },
        { name: 'Dutch', code: 'nl', text: 'Ik hou van jou', flag: '🇳🇱' },
        { name: 'Russian', code: 'ru', text: 'Я тебя люблю', flag: '🇷🇺' },
        { name: 'Ukrainian', code: 'uk', text: 'Я тебе люблю', flag: '🇺🇦' },
        { name: 'Polish', code: 'pl', text: 'Kocham cię', flag: '🇵🇱' },
        { name: 'Czech', code: 'cs', text: 'Miluji tě', flag: '🇨🇿' },
        { name: 'Slovak', code: 'sk', text: 'Milujem ťa', flag: '🇸🇰' },
        { name: 'Hungarian', code: 'hu', text: 'Szeretlek', flag: '🇭🇺' },
        { name: 'Romanian', code: 'ro', text: 'Te iubesc', flag: '🇷🇴' },
        { name: 'Bulgarian', code: 'bg', text: 'Обичам те', flag: '🇧🇬' },
        { name: 'Greek', code: 'el', text: "Σ' αγαπώ", flag: '🇬🇷' },
        { name: 'Swedish', code: 'sv', text: 'Jag älskar dig', flag: '🇸🇪' },
        { name: 'Norwegian', code: 'no', text: 'Jeg elsker deg', flag: '🇳🇴' },
        { name: 'Danish', code: 'da', text: 'Jeg elsker dig', flag: '🇩🇰' },
        { name: 'Finnish', code: 'fi', text: 'Minä rakastan sinua', flag: '🇫🇮' },
        { name: 'Icelandic', code: 'is', text: 'Ég elska þig', flag: '🇮🇸' },
        { name: 'Welsh', code: 'cy', text: "Rwy'n dy garu di", flag: '🏴󠁧󠁢󠁷󠁬󠁳󠁿' },
        { name: 'Lithuanian', code: 'lt', text: 'Aš tave myliu', flag: '🇱🇹' },
        { name: 'Latvian', code: 'lv', text: 'Es tevi mīlu', flag: '🇱🇻' },
        { name: 'Estonian', code: 'et', text: 'Ma armastan sind', flag: '🇪🇪' },
        { name: 'Serbian', code: 'sr', text: 'Волим те', flag: '🇷🇸' },
        { name: 'Croatian', code: 'hr', text: 'Volim te', flag: '🇭🇷' },
        { name: 'Albanian', code: 'sq', text: 'Të dua', flag: '🇦🇱' },
        { name: 'Arabic', code: 'ar', text: 'أنا أحبك', flag: '🇦🇪' },
        { name: 'Hindi', code: 'hi', text: 'मैं तुमसे प्यार करता हूँ', flag: '🇮🇳' },
        { name: 'Bengali', code: 'bn', text: 'আমি তোমাকে ভালোবাসি', flag: '🇧🇩' },
        { name: 'Urdu', code: 'ur', text: 'میں تم سے پیار کرتا ہوں', flag: '🇵🇰' },
        { name: 'Turkish', code: 'tr', text: 'Seni seviyorum', flag: '🇹🇷' },
        { name: 'Hebrew', code: 'he', text: 'אני אוהב אותך', flag: '🇮🇱' },
        { name: 'Swahili', code: 'sw', text: 'Nakupenda', flag: '🇹🇿' },
        { name: 'Afrikaans', code: 'af', text: 'Ek het jou lief', flag: '🇿🇦' },
        { name: 'Amharic', code: 'am', text: 'እወድሃለሁ', flag: '🇪🇹' },
        { name: 'Hausa', code: 'ha', text: 'Ina son ku', flag: '🇳🇬' }
    ]
};

// ==========================================
// 💎 Hidden SSR Frieren Data
// ==========================================
const ssrFrierenData = {
    "71": { 
        text: "I just wanted to show you the scenery I saw. So that in the days to come, you wouldn't feel alone.", 
        author: "Himmel", 
        style: "Eternal Memory",
        flower: "Blue Moon Weed (Selfless longing across time)",
        item: "Silver Mirrored Lotus Ring",
        color: "Pale Moon Blue",
        number: "10"
    },
    "72": { 
        text: "I knew human lifespans were short, so why didn't I ever think to get to know him better?", 
        author: "Frieren", 
        style: "Eternal Memory",
        flower: "Mirrored Lotus (Eternal love)",
        item: "Magic that creates a field of flowers",
        color: "Dawn Elf White",
        number: "1/100" 
    },
    "73": { 
        text: "Even if it's just a little bit, I hope to leave a trace in his heart. Also, Lord Stark is truly an idiot.", 
        author: "Fern", 
        style: "Eternal Memory",
        flower: "Restrained and gentle waiting",
        item: "Ribbon hair tie picked by Stark",
        color: "Mage's Deep Purple",
        number: "2"
    },
    "74": { 
        text: "No matter how trivial the memories are, I don't want to forget them. Because Master said, as long as you strive to live on, one day you will meet someone who understands you.", 
        author: "Stark", 
        style: "Eternal Memory",
        flower: "The resilience to shield you from everything",
        item: "Master Eisen's special hamburger steak",
        color: "Warrior's Crimson",
        number: "0" 
    }
};