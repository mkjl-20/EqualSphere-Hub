export const translations = {
    en: {
        nav: {
            community: "Community Feed",
            resources: "Resources",
            myThreads: "My Threads",
            account: "Account Settings",
            aiCompanion: "AI Companion",
            login: "Login",
            logout: "Log out",
            notifications: "Notifications",
        },
        home: {
            heroTitle: "A Safe Space for Your Voice",
            heroSubtitle: "Share your experiences safely and find the support you need. Your anonymity is our priority.",
            shareStory: "Share Your Story",
            searchPlaceholder: "Search threads...",
            allCategories: "All Categories",
            recentActivity: "Recent Activity",
        },
        ai: {
            title: "AI Companion",
            placeholder: "Type your message...",
            disclaimer: "I'm an AI assistant. While I'm here to support you, please remember I'm not a replacement for professional help.",
        },
        auth: {
            loginTitle: "Login",
            registerTitle: "Create Account",
            forgotPassword: "Forgot Password?",
        }
    },
    es: {
        nav: {
            community: "Feed de la Comunidad",
            resources: "Recursos",
            myThreads: "Mis Hilos",
            account: "Ajustes de Cuenta",
            aiCompanion: "Compañero IA",
            login: "Iniciar Sesión",
            logout: "Cerrar Sesión",
            notifications: "Notificaciones",
        },
        home: {
            heroTitle: "Un Espacio Seguro para tu Voz",
            heroSubtitle: "Comparte tus experiencias de forma segura y encuentra el apoyo que necesitas. Tu anonimato es nuestra prioridad.",
            shareStory: "Comparte tu Historia",
            searchPlaceholder: "Buscar hilos...",
            allCategories: "Todas las Categorías",
            recentActivity: "Actividad Reciente",
        },
        ai: {
            title: "Compañero IA",
            placeholder: "Escribe tu mensaje...",
            disclaimer: "Soy un asistente de IA. Aunque estoy aquí para apoyarte, por favor recuerda que no soy un reemplazo para la ayuda profesional.",
        },
        auth: {
            loginTitle: "Iniciar Sesión",
            registerTitle: "Crear Cuenta",
            forgotPassword: "¿Olvidaste tu contraseña?",
        }
    },
    fr: {
        nav: {
            community: "Fil de la Communauté",
            resources: "Ressources",
            myThreads: "Mes Sujets",
            account: "Paramètres du Compte",
            aiCompanion: "Compagnon IA",
            login: "Connexion",
            logout: "Déconnexion",
            notifications: "Notifications",
        },
        home: {
            heroTitle: "Un Espace Sûr pour votre Voix",
            heroSubtitle: "Partagez vos expériences en toute sécurité et trouvez le soutien dont vous avez besoin. Votre anonymat est notre priorité.",
            shareStory: "Partagez votre Histoire",
            searchPlaceholder: "Rechercher des sujets...",
            allCategories: "Toutes les Catégories",
            recentActivity: "Activité Récente",
        },
        ai: {
            title: "Compagnon IA",
            placeholder: "Tapez votre message...",
            disclaimer: "Je suis un assistant d'IA. Bien que je sois là pour vous soutenir, n'oubliez pas que je ne remplace pas l'aide professionnelle.",
        },
        auth: {
            loginTitle: "Connexion",
            registerTitle: "Créer un Compte",
            forgotPassword: "Mot de passe oublié ?",
        }
    },
    tl: {
        nav: {
            community: "Feed ng Komunidad",
            resources: "Mga Mapagkukunan",
            myThreads: "Aking Mga Threads",
            account: "Ayos ng Account",
            aiCompanion: "AI Companion",
            login: "Mag-login",
            logout: "Mag-logout",
            notifications: "Mga Abiso",
        },
        home: {
            heroTitle: "Ligtas na Lugar para sa Iyong Tinig",
            heroSubtitle: "Ibahagi ang iyong mga karanasan nang ligtas at hanapin ang suportang kailangan mo. Ang iyong anonymity ay aming prayoridad.",
            shareStory: "Ibahagi ang Iyong Kwento",
            searchPlaceholder: "Maghanap ng mga threads...",
            allCategories: "Lahat ng Kategorya",
            recentActivity: "Kamakailang Aktibidad",
        },
        ai: {
            title: "AI Companion",
            placeholder: "I-type ang iyong mensahe...",
            disclaimer: "Ako ay isang AI assistant. Habang narito ako para suportahan ka, pakatandaan na hindi ako kapalit ng propesyonal na tulong.",
        },
        auth: {
            loginTitle: "Mag-login",
            registerTitle: "Gumawa ng Account",
            forgotPassword: "Nakalimutan ang Password?",
        }
    },
    ja: {
        nav: {
            community: "コミュニティフィード",
            resources: "リソース",
            myThreads: "マイ・スレッド",
            account: "アカウント設定",
            aiCompanion: "AIコンパニオン",
            login: "ログイン",
            logout: "ログアウト",
            notifications: "通知",
        },
        home: {
            heroTitle: "あなたの声のための安全な場所",
            heroSubtitle: "経験を安全に共有し、必要なサポートを見つけましょう。あなたの匿名性は私たちの最優先事項です。",
            shareStory: "ストーリーを共有する",
            searchPlaceholder: "スレッドを検索...",
            allCategories: "すべてのカテゴリ",
            recentActivity: "最近のアクティビティ",
        },
        ai: {
            title: "AIコンパニオン",
            placeholder: "メッセージを入力...",
            disclaimer: "私はAIアシスタントです。あなたをサポートするためにここにいますが、専門家による助けの代わりではないことを忘れないでください。",
        },
        auth: {
            loginTitle: "ログイン",
            registerTitle: "アカウント作成",
            forgotPassword: "パスワードをお忘れですか？",
        }
    }
};

export type Language = keyof typeof translations;
