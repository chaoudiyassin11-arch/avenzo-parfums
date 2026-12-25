import { StatusBar } from 'expo-status-bar';
import { useEffect, useMemo, useRef, useState } from 'react';
import {
  Alert,
  Image,
  Linking,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
  useWindowDimensions,
  type ScrollViewInstance,
} from 'react-native';
import { supabase } from './src/supabase';

type Language = 'en' | 'fr' | 'ar';
type Product = {
  id: string;
  name: Record<Language, string>;
  notes: Record<Language, string>;
  price: number;
  color: string;
  image_url: string | null;
  is_active: boolean;
};

const whatsappNumber = '212630268342';
const storeUrl =
  Platform.OS === 'web' && typeof window !== 'undefined'
    ? `${window.location.origin}/`
    : 'https://avenzo-parfums.vercel.app/';

const copy: Record<Language, Record<string, string>> = {
  en: {
    eyebrow: 'A SCENT TO REMEMBER',
    headline: 'Find your\\nsignature scent.',
    intro: 'A considered collection of fragrances, chosen to make every day feel a little more special.',
    shop: 'Discover the collection',
    collection: 'The collection',
    collectionIntro: 'Thoughtful scents for every moment.',
    add: 'Add to bag',
    added: 'Added',
    bag: 'Your selection',
    items: 'items',
    order: 'Order on WhatsApp',
    orderMessage: 'Hello Avenzo Parfums! I would like to order:',
    footer: 'A little luxury, every day.',
    demo: 'Preview catalog — replace sample products and prices before launch.',
    remove: 'Remove one',
    linkError: 'WhatsApp could not be opened. Please try again.',
    manage: 'Manage catalog',
    done: 'Done',
    managerTitle: 'Catalog manager',
    localOnly: 'Changes here update the shared catalog for your customers.',
    addProduct: 'Add product',
    edit: 'Edit',
    delete: 'Delete',
    confirmDelete: 'Delete this product?',
    confirm: 'Confirm',
    cancel: 'Cancel',
    save: 'Save product',
    name: 'Name',
    notesLabel: 'Description / scent notes',
    priceLabel: 'Price (MAD)',
    requiredFields: 'Enter a name and description in all three languages, plus a price greater than zero.',
    storageError: 'The shared catalog could not be loaded. Please try again later.',
    setupError: 'The store database is not connected yet.',
    loginTitle: 'Admin sign in',
    email: 'Email',
    password: 'Password',
    signIn: 'Sign in',
    signOut: 'Sign out',
    loginError: 'Sign-in failed or this account is not authorized to manage the store.',
    forgotPassword: 'Forgot password?',
    resetSent: 'Password reset email sent. Open its link on this device to set a new password.',
    resetRequestError: 'Could not send the reset email:',
    enterEmail: 'Enter the admin email address first.',
    resetTitle: 'Set a new password',
    newPassword: 'New password',
    updatePassword: 'Update password',
    resetError: 'Could not complete the password reset. The link may have expired; request a new one.',
    adminOnly: 'Only an authorized store administrator can change products.',
    imageUrl: 'Product photo URL (optional)',
    noProducts: 'No products are available right now.',
    saveError: 'Could not save this product. Please try again.',
    deleteError: 'Could not delete this product. Please try again.',
  },
  fr: {
    eyebrow: 'UN PARFUM INOUBLIABLE',
    headline: 'Trouvez votre\\nparfum signature.',
    intro: 'Une collection choisie avec soin pour rendre chaque journée un peu plus spéciale.',
    shop: 'Découvrir la collection',
    collection: 'La collection',
    collectionIntro: 'Des parfums pensés pour chaque instant.',
    add: 'Ajouter au panier',
    added: 'Ajouté',
    bag: 'Votre sélection',
    items: 'articles',
    order: 'Commander sur WhatsApp',
    orderMessage: 'Bonjour Avenzo Parfums ! Je souhaite commander :',
    footer: 'Un peu de luxe, chaque jour.',
    demo: 'Catalogue aperçu — remplacez les produits et prix avant le lancement.',
    remove: 'Retirer un article',
    linkError: 'WhatsApp ne s’est pas ouvert. Veuillez réessayer.',
    manage: 'Gérer le catalogue',
    done: 'Terminé',
    managerTitle: 'Gestion du catalogue',
    localOnly: 'Les modifications mettent à jour le catalogue partagé avec vos clients.',
    addProduct: 'Ajouter un produit',
    edit: 'Modifier',
    delete: 'Supprimer',
    confirmDelete: 'Supprimer ce produit ?',
    confirm: 'Confirmer',
    cancel: 'Annuler',
    save: 'Enregistrer',
    name: 'Nom',
    notesLabel: 'Description / notes olfactives',
    priceLabel: 'Prix (MAD)',
    requiredFields: 'Saisissez un nom et une description dans les trois langues, ainsi qu’un prix supérieur à zéro.',
    storageError: 'Impossible de charger le catalogue partagé. Veuillez réessayer plus tard.',
    setupError: 'La base de données du magasin n’est pas encore connectée.',
    loginTitle: 'Connexion administrateur',
    email: 'E-mail',
    password: 'Mot de passe',
    signIn: 'Se connecter',
    signOut: 'Se déconnecter',
    loginError: 'Échec de connexion ou compte non autorisé à gérer la boutique.',
    forgotPassword: 'Mot de passe oublié ?',
    resetSent: 'E-mail de réinitialisation envoyé. Ouvrez son lien sur cet appareil pour choisir un nouveau mot de passe.',
    resetRequestError: 'Impossible d’envoyer l’e-mail de réinitialisation :',
    enterEmail: 'Saisissez d’abord l’adresse e-mail administrateur.',
    resetTitle: 'Nouveau mot de passe',
    newPassword: 'Nouveau mot de passe',
    updatePassword: 'Modifier le mot de passe',
    resetError: 'Impossible de réinitialiser le mot de passe. Le lien a peut-être expiré ; demandez-en un nouveau.',
    adminOnly: 'Seul un administrateur autorisé peut modifier les produits.',
    imageUrl: 'Lien vers la photo du produit (facultatif)',
    noProducts: 'Aucun produit disponible pour le moment.',
    saveError: 'Impossible d’enregistrer ce produit. Veuillez réessayer.',
    deleteError: 'Impossible de supprimer ce produit. Veuillez réessayer.',
  },
  ar: {
    eyebrow: 'عطر لا يُنسى',
    headline: 'اكتشف عطرك\\nالذي يميزك.',
    intro: 'مجموعة مختارة بعناية لتجعل كل يوم أكثر تميزاً.',
    shop: 'اكتشف المجموعة',
    collection: 'المجموعة',
    collectionIntro: 'عطور مميزة لكل لحظة.',
    add: 'أضف إلى السلة',
    added: 'تمت الإضافة',
    bag: 'اختياراتك',
    items: 'منتجات',
    order: 'اطلب عبر واتساب',
    orderMessage: 'مرحباً أفينزو للعطور! أود طلب:',
    footer: 'لمسة من الفخامة كل يوم.',
    demo: 'كتالوج تجريبي — يرجى استبدال المنتجات والأسعار قبل الإطلاق.',
    remove: 'إزالة قطعة',
    linkError: 'تعذر فتح واتساب. يرجى المحاولة مرة أخرى.',
    manage: 'إدارة المنتجات',
    done: 'تم',
    managerTitle: 'إدارة المجموعة',
    localOnly: 'تُحدّث التعديلات الكتالوج المشترك ليظهر لعملائك.',
    addProduct: 'إضافة منتج',
    edit: 'تعديل',
    delete: 'حذف',
    confirmDelete: 'هل تريد حذف هذا المنتج؟',
    confirm: 'تأكيد',
    cancel: 'إلغاء',
    save: 'حفظ المنتج',
    name: 'الاسم',
    notesLabel: 'الوصف / مكونات العطر',
    priceLabel: 'السعر (درهم)',
    requiredFields: 'أدخل الاسم والوصف باللغات الثلاث، وسعراً أكبر من صفر.',
    storageError: 'تعذر تحميل الكتالوج المشترك. يرجى المحاولة لاحقاً.',
    setupError: 'لم يتم ربط قاعدة بيانات المتجر بعد.',
    loginTitle: 'تسجيل دخول المسؤول',
    email: 'البريد الإلكتروني',
    password: 'كلمة المرور',
    signIn: 'تسجيل الدخول',
    signOut: 'تسجيل الخروج',
    loginError: 'فشل تسجيل الدخول أو أن الحساب غير مخول لإدارة المتجر.',
    forgotPassword: 'هل نسيت كلمة المرور؟',
    resetSent: 'تم إرسال رسالة إعادة التعيين. افتح رابطها على هذا الجهاز لاختيار كلمة مرور جديدة.',
    resetRequestError: 'تعذر إرسال رسالة إعادة التعيين:',
    enterEmail: 'أدخل البريد الإلكتروني للمسؤول أولاً.',
    resetTitle: 'تعيين كلمة مرور جديدة',
    newPassword: 'كلمة المرور الجديدة',
    updatePassword: 'تحديث كلمة المرور',
    resetError: 'تعذرت إعادة تعيين كلمة المرور. ربما انتهت صلاحية الرابط؛ اطلب رابطاً جديداً.',
    adminOnly: 'يمكن للمسؤول المصرح له فقط تعديل المنتجات.',
    imageUrl: 'رابط صورة المنتج (اختياري)',
    noProducts: 'لا توجد منتجات متاحة حالياً.',
    saveError: 'تعذر حفظ المنتج. يرجى المحاولة مرة أخرى.',
    deleteError: 'تعذر حذف المنتج. يرجى المحاولة مرة أخرى.',
  },
};

const languages: { code: Language; label: string }[] = [
  { code: 'en', label: 'EN' },
  { code: 'fr', label: 'FR' },
  { code: 'ar', label: 'عربي' },
];

type ProductRow = {
  id: string;
  name: unknown;
  notes: unknown;
  price_mad: number;
  color: string;
  image_url: string | null;
  is_active: boolean;
};

function readableError(error: unknown): string {
  if (error instanceof Error) return error.message;
  if (error && typeof error === 'object') {
    const value = error as Record<string, unknown>;
    const parts = ['message', 'code', 'details', 'hint']
      .map((key) => value[key])
      .filter((part): part is string | number => typeof part === 'string' || typeof part === 'number')
      .map(String);
    if (parts.length > 0) return parts.join(' — ');
  }
  return String(error);
}

function localizedText(value: unknown): Record<Language, string> {
  if (!value || typeof value !== 'object' || Array.isArray(value)) {
    throw new Error('Invalid localized product text');
  }
  const record = value as Record<string, unknown>;
  const result: Record<Language, string> = { en: '', fr: '', ar: '' };
  for (const { code } of languages) {
    if (typeof record[code] !== 'string') {
      throw new Error('Product translation is missing');
    }
    result[code] = record[code];
  }
  return result;
}

function productFromRow(row: ProductRow): Product {
  return {
    id: row.id,
    name: localizedText(row.name),
    notes: localizedText(row.notes),
    price: Number(row.price_mad),
    color: row.color,
    image_url: row.image_url,
    is_active: row.is_active,
  };
}

async function loadProducts(includeInactive: boolean): Promise<Product[]> {
  if (!supabase) throw new Error('Supabase is not configured');
  let request = supabase.from('products').select('*').order('created_at', { ascending: true });
  if (!includeInactive) request = request.eq('is_active', true);
  const { data, error } = await request;
  if (error) throw error;
  return data.map(productFromRow);
}

export default function App() {
  const { width } = useWindowDimensions();
  const compact = width < 640;
  const [adminEntryEnabled] = useState(
    () =>
      Platform.OS !== 'web' ||
      (typeof window !== 'undefined' &&
        new URLSearchParams(window.location.search).get('admin') === '1'),
  );
  const [language, setLanguage] = useState<Language>('en');
  const [basket, setBasket] = useState<Record<string, number>>({});
  const [catalog, setCatalog] = useState<Product[]>([]);
  const [catalogLoading, setCatalogLoading] = useState(true);
  const [catalogError, setCatalogError] = useState<string | null>(null);
  const [managerOpen, setManagerOpen] = useState(false);
  const [isAdmin, setIsAdmin] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [authError, setAuthError] = useState(false);
  const [resetRequestError, setResetRequestError] = useState('');
  const [emailRequired, setEmailRequired] = useState(false);
  const [resetMode, setResetMode] = useState(false);
  const [resetSent, setResetSent] = useState(false);
  const [newPassword, setNewPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [writeError, setWriteError] = useState(false);
  const [draft, setDraft] = useState<Product | null>(null);
  const [priceInput, setPriceInput] = useState('');
  const [imageUrlInput, setImageUrlInput] = useState('');
  const [formError, setFormError] = useState(false);
  const [pendingDelete, setPendingDelete] = useState<string | null>(null);
  const [lastAdded, setLastAdded] = useState<string | null>(null);
  const [collectionOffset, setCollectionOffset] = useState(0);
  const scrollRef = useRef<ScrollViewInstance | null>(null);
  const text = copy[language];
  const rtl = language === 'ar';

  useEffect(() => {
    const client = supabase;
    if (!client) {
      setCatalogError('setup');
      setCatalogLoading(false);
      return;
    }

    let active = true;
    const verifyAdmin = async (userId?: string) => {
      if (!userId) {
        if (active) setIsAdmin(false);
        return;
      }
      const { data, error } = await client
        .from('admin_users')
        .select('user_id')
        .eq('user_id', userId)
        .maybeSingle();
      if (!active) return;
      setIsAdmin(!error && Boolean(data));
      setAuthError(Boolean(error));
    };

    void client.auth.getSession().then(({ data, error }) => {
      if (error) setAuthError(true);
      void verifyAdmin(data.session?.user.id);
    });
    const { data: authListener } = client.auth.onAuthStateChange((_event, session) => {
      if (_event === 'PASSWORD_RECOVERY') {
        setResetMode(true);
        setAuthError(false);
      }
      void Promise.resolve().then(() => verifyAdmin(session?.user.id));
    });

    return () => {
      active = false;
      authListener.subscription.unsubscribe();
    };
  }, []);

  useEffect(() => {
    const client = supabase;
    if (!client) return;
    let active = true;
    const refresh = async () => {
      try {
        const nextCatalog = await loadProducts(isAdmin);
        if (!active) return;
        setCatalog(nextCatalog);
        setCatalogError(null);
      } catch (error) {
        if (active) {
          setCatalogError(readableError(error));
        }
      } finally {
        if (active) setCatalogLoading(false);
      }
    };

    void refresh();
    const channel = client
      .channel('avenzo-products')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'products' }, () => {
        void refresh();
      })
      .subscribe();

    return () => {
      active = false;
      void client.removeChannel(channel);
    };
  }, [isAdmin]);

  const basketItems = useMemo(
    () =>
      catalog
        .filter((product) => (basket[product.id] ?? 0) > 0)
        .map((product) => ({ product, quantity: basket[product.id] })),
    [basket, catalog],
  );
  const itemCount = basketItems.reduce((sum, item) => sum + item.quantity, 0);
  const total = basketItems.reduce(
    (sum, item) => sum + item.product.price * item.quantity,
    0,
  );

  const formatPrice = (price: number) =>
    new Intl.NumberFormat(language === 'ar' ? 'ar-MA' : language === 'fr' ? 'fr-MA' : 'en-MA', {
      style: 'currency',
      currency: 'MAD',
      maximumFractionDigits: 0,
    }).format(price);

  const addToBasket = (id: string) => {
    setBasket((current) => ({ ...current, [id]: (current[id] ?? 0) + 1 }));
    setLastAdded(id);
    setTimeout(() => setLastAdded((current) => (current === id ? null : current)), 1200);
  };

  const decrementBasket = (id: string) => {
    setBasket((current) => {
      const quantity = current[id] ?? 0;
      if (quantity <= 1) {
        const { [id]: _removed, ...remaining } = current;
        return remaining;
      }
      return { ...current, [id]: quantity - 1 };
    });
  };

  const signIn = async () => {
    if (!supabase) return;
    setBusy(true);
    setAuthError(false);
    const { data, error } = await supabase.auth.signInWithPassword({
      email: email.trim(),
      password,
    });
    if (error || !data.user) {
      setAuthError(true);
      setBusy(false);
      return;
    }

    const { data: membership, error: membershipError } = await supabase
      .from('admin_users')
      .select('user_id')
      .eq('user_id', data.user.id)
      .maybeSingle();
    if (membershipError || !membership) {
      await supabase.auth.signOut();
      setIsAdmin(false);
      setAuthError(true);
      setBusy(false);
      return;
    }
    setIsAdmin(true);
    setAuthError(false);
    setPassword('');
    setBusy(false);
  };

  const sendPasswordReset = async () => {
    setAuthError(false);
    setResetRequestError('');
    setEmailRequired(false);
    setResetSent(false);
    if (!email.trim()) {
      setEmailRequired(true);
      return;
    }
    if (!supabase) {
      setResetRequestError(text.setupError);
      return;
    }
    setBusy(true);
    const { error } = await supabase.auth.resetPasswordForEmail(email.trim(), {
      redirectTo: storeUrl,
    });
    setResetRequestError(error ? error.message : '');
    setResetSent(!error);
    setBusy(false);
  };

  const updatePassword = async () => {
    if (!supabase || newPassword.length < 8) {
      setAuthError(true);
      return;
    }
    setBusy(true);
    setAuthError(false);
    const { error } = await supabase.auth.updateUser({ password: newPassword });
    if (error) {
      setAuthError(true);
      setBusy(false);
      return;
    }
    setNewPassword('');
    setResetMode(false);
    setAuthError(false);
    setBusy(false);
  };

  const signOut = async () => {
    if (!supabase) return;
    const { error } = await supabase.auth.signOut();
    if (error) {
      setAuthError(true);
      return;
    }
    setIsAdmin(false);
    setDraft(null);
  };

  const startNewProduct = () => {
    setDraft({
      id: '',
      name: { en: '', fr: '', ar: '' },
      notes: { en: '', fr: '', ar: '' },
      price: 0,
      color: '#bd8d5c',
      image_url: null,
      is_active: true,
    });
    setPriceInput('');
    setImageUrlInput('');
    setFormError(false);
    setPendingDelete(null);
  };

  const startEditingProduct = (product: Product) => {
    setDraft({
      ...product,
      name: { ...product.name },
      notes: { ...product.notes },
    });
    setPriceInput(String(product.price));
    setImageUrlInput(product.image_url ?? '');
    setFormError(false);
    setPendingDelete(null);
  };

  const saveProduct = async () => {
    if (!draft) return;
    setWriteError(false);
    const price = Number(priceInput);
    const hasTranslations = languages.every(
      ({ code }) => draft.name[code].trim() && draft.notes[code].trim(),
    );
    const validImageUrl = !imageUrlInput.trim() || /^https?:\/\/\S+$/i.test(imageUrlInput.trim());
    if (!hasTranslations || !Number.isFinite(price) || price <= 0 || !validImageUrl || !supabase) {
      setFormError(true);
      return;
    }

    setBusy(true);
    const values = {
      name: draft.name,
      notes: draft.notes,
      price_mad: price,
      color: draft.color,
      image_url: imageUrlInput.trim() || null,
      is_active: draft.is_active,
    };
    const exists = catalog.some((product) => product.id === draft.id);
    const result = exists
      ? await supabase.from('products').update(values).eq('id', draft.id)
      : await supabase.from('products').insert(values);
    if (result.error) {
      setBusy(false);
      setWriteError(true);
      return;
    }

    try {
      setCatalog(await loadProducts(true));
      setDraft(null);
      setFormError(false);
      setWriteError(false);
    } catch (error) {
      setCatalogError(readableError(error));
    } finally {
      setBusy(false);
    }
  };

  const deleteProduct = async (id: string) => {
    if (!supabase) return;
    setWriteError(false);
    setBusy(true);
    const { error } = await supabase.from('products').delete().eq('id', id);
    if (error) {
      setWriteError(true);
      setBusy(false);
      return;
    }
    setBasket((current) => {
      const { [id]: _removed, ...remaining } = current;
      return remaining;
    });
    setPendingDelete(null);
    setWriteError(false);
    if (draft?.id === id) setDraft(null);
    try {
      setCatalog(await loadProducts(true));
    } catch (error) {
      setCatalogError(readableError(error));
    } finally {
      setBusy(false);
    }
  };

  const orderOnWhatsApp = async () => {
    const lines = basketItems.map(
      ({ product, quantity }) => `${quantity} x ${product.name[language]} — ${formatPrice(product.price * quantity)}`,
    );
    const message = `${text.orderMessage}\n${lines.join('\n')}\n\nTotal: ${formatPrice(total)}`;
    const url = `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(message)}`;
    try {
      await Linking.openURL(url);
    } catch {
      Alert.alert(text.linkError);
    }
  };

  return (
    <View style={styles.app}>
      <StatusBar style="dark" />
      <ScrollView
        ref={scrollRef}
        contentContainerStyle={[styles.page, compact && styles.pageCompact]}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.topBar}>
          <Image
            accessibilityLabel="Avenzo Parfums"
            resizeMode="contain"
            source={require('./assets/avenzo-logo.png')}
            style={[styles.logo, compact && styles.logoCompact]}
          />
          <View style={[styles.topBarActions, compact && styles.topBarActionsCompact]}>
            {adminEntryEnabled && (
              <Pressable
                accessibilityRole="button"
                onPress={() => {
                  setManagerOpen((open) => !open);
                  setDraft(null);
                  setFormError(false);
                  setAuthError(false);
                }}
                style={styles.managerToggle}
              >
                <Text style={styles.managerToggleText}>{managerOpen ? text.done : text.manage}</Text>
              </Pressable>
            )}
            <View style={styles.languagePicker}>
              {languages.map((option) => (
                <Pressable
                  key={option.code}
                  accessibilityRole="button"
                  accessibilityLabel={`Change language to ${option.label}`}
                  onPress={() => setLanguage(option.code)}
                  style={[
                    styles.languageButton,
                    language === option.code && styles.languageButtonActive,
                  ]}
                >
                  <Text
                    style={[
                      styles.languageText,
                      language === option.code && styles.languageTextActive,
                    ]}
                  >
                    {option.label}
                  </Text>
                </Pressable>
              ))}
            </View>
          </View>
        </View>

        <View style={[styles.hero, compact && styles.heroCompact, rtl && !compact && styles.heroRTL]}>
          <View style={styles.heroCopy}>
            <Text style={[styles.eyebrow, rtl && styles.textRTL]}>{text.eyebrow}</Text>
            <Text style={[styles.headline, compact && styles.headlineCompact, rtl && styles.textRTL]}>
              {text.headline.replace('\\n', '\n')}
            </Text>
            <Text style={[styles.intro, rtl && styles.textRTL]}>{text.intro}</Text>
            <Pressable
              accessibilityRole="button"
              onPress={() => scrollRef.current?.scrollTo({ y: collectionOffset, animated: true })}
              style={[styles.heroButton, rtl && styles.rowReverse]}
            >
              <Text style={styles.heroButtonText}>{text.shop}</Text>
              <Text style={styles.heroArrow}>{rtl ? '←' : '→'}</Text>
            </Pressable>
          </View>
          <View style={[styles.heroArt, compact && styles.heroArtCompact]} accessibilityLabel="Decorative perfume bottle illustration">
            <View style={styles.artHalo} />
            <View style={styles.heroBottleCap} />
            <View style={styles.heroBottleNeck} />
            <View style={styles.heroBottle}>
              <View style={styles.heroBottleShine} />
              <Text style={styles.heroBottleLabel}>AVENZO</Text>
              <Text style={styles.heroBottleSmall}>PARFUMS</Text>
            </View>
            <View style={styles.heroShadow} />
            <Text style={styles.artCaption}>EAU DE PARFUM · MAROC</Text>
          </View>
        </View>

        {managerOpen && (
          <View style={styles.managerPanel}>
            <View style={[styles.managerHeader, rtl && styles.rowReverse]}>
              <Text style={[styles.managerTitle, rtl && styles.textRTL]}>{text.managerTitle}</Text>
              {isAdmin ? (
                <View style={styles.managerRowActions}>
                  <Pressable accessibilityRole="button" onPress={signOut} style={styles.cancelButton}>
                    <Text style={styles.cancelButtonText}>{text.signOut}</Text>
                  </Pressable>
                  <Pressable accessibilityRole="button" onPress={startNewProduct} style={styles.managerAddButton}>
                    <Text style={styles.managerAddButtonText}>+ {text.addProduct}</Text>
                  </Pressable>
                </View>
              ) : null}
            </View>
            <Text style={[styles.managerNotice, rtl && styles.textRTL]}>{text.localOnly}</Text>
            {catalogError === 'setup' ? (
              <Text accessibilityRole="alert" style={[styles.managerError, rtl && styles.textRTL]}>
                {text.setupError}
              </Text>
            ) : resetMode ? (
              <>
                <Text style={[styles.fieldLabel, rtl && styles.textRTL]}>{text.resetTitle}</Text>
                <TextInput
                  accessibilityLabel={text.newPassword}
                  autoComplete="new-password"
                  secureTextEntry
                  value={newPassword}
                  onChangeText={setNewPassword}
                  style={styles.managerInput}
                />
                {authError && (
                  <Text accessibilityRole="alert" style={[styles.managerError, rtl && styles.textRTL]}>
                    {text.resetError}
                  </Text>
                )}
                <View style={[styles.formActions, rtl && styles.rowReverse]}>
                  <Pressable
                    accessibilityRole="button"
                    disabled={busy}
                    onPress={updatePassword}
                    style={styles.saveButton}
                  >
                    <Text style={styles.saveButtonText}>{text.updatePassword}</Text>
                  </Pressable>
                </View>
              </>
            ) : !isAdmin ? (
              <>
                <Text style={[styles.fieldLabel, rtl && styles.textRTL]}>{text.email}</Text>
                <TextInput
                  accessibilityLabel={text.email}
                  autoCapitalize="none"
                  autoComplete="email"
                  keyboardType="email-address"
                  value={email}
                  onChangeText={setEmail}
                  style={styles.managerInput}
                />
                <Text style={[styles.fieldLabel, rtl && styles.textRTL]}>{text.password}</Text>
                <TextInput
                  accessibilityLabel={text.password}
                  autoComplete="current-password"
                  secureTextEntry
                  value={password}
                  onChangeText={setPassword}
                  style={styles.managerInput}
                />
                {authError && (
                  <Text accessibilityRole="alert" style={[styles.managerError, rtl && styles.textRTL]}>
                    {text.loginError}
                  </Text>
                )}
                {emailRequired && (
                  <Text accessibilityRole="alert" style={[styles.managerError, rtl && styles.textRTL]}>
                    {text.enterEmail}
                  </Text>
                )}
                {resetRequestError ? (
                  <Text accessibilityRole="alert" style={[styles.managerError, rtl && styles.textRTL]}>
                    {text.resetRequestError} {resetRequestError}
                  </Text>
                ) : null}
                {resetSent && (
                  <Text style={[styles.managerNotice, rtl && styles.textRTL]}>{text.resetSent}</Text>
                )}
                <View style={[styles.formActions, rtl && styles.rowReverse]}>
                  <Pressable
                    accessibilityRole="button"
                    disabled={busy}
                    onPress={signIn}
                    style={styles.saveButton}
                  >
                    <Text style={styles.saveButtonText}>{text.signIn}</Text>
                  </Pressable>
                  <Pressable
                    accessibilityRole="button"
                    disabled={busy}
                    onPress={sendPasswordReset}
                    style={styles.cancelButton}
                  >
                    <Text style={styles.cancelButtonText}>{text.forgotPassword}</Text>
                  </Pressable>
                </View>
              </>
            ) : (
              <>
                <Text style={[styles.adminOnlyNotice, rtl && styles.textRTL]}>{text.adminOnly}</Text>
                {catalogError && catalogError !== 'setup' && (
                  <Text accessibilityRole="alert" style={[styles.managerError, rtl && styles.textRTL]}>
                    {text.storageError} ({catalogError})
                  </Text>
                )}
                {writeError && (
                  <Text accessibilityRole="alert" style={[styles.managerError, rtl && styles.textRTL]}>
                    {text.saveError}
                  </Text>
                )}

                {draft && (
                  <View style={styles.productForm}>
                {languages.map(({ code, label }) => (
                  <View key={code} style={styles.translationFields}>
                    <Text style={styles.languageFieldHeading}>{label}</Text>
                    <Text style={[styles.fieldLabel, rtl && styles.textRTL]}>{text.name}</Text>
                    <TextInput
                      accessibilityLabel={`${text.name} ${label}`}
                      value={draft.name[code]}
                      onChangeText={(value) =>
                        setDraft((current) =>
                          current ? { ...current, name: { ...current.name, [code]: value } } : current,
                        )
                      }
                      style={[styles.managerInput, code === 'ar' && styles.inputRTL]}
                    />
                    <Text style={[styles.fieldLabel, rtl && styles.textRTL]}>{text.notesLabel}</Text>
                    <TextInput
                      accessibilityLabel={`${text.notesLabel} ${label}`}
                      value={draft.notes[code]}
                      onChangeText={(value) =>
                        setDraft((current) =>
                          current ? { ...current, notes: { ...current.notes, [code]: value } } : current,
                        )
                      }
                      style={[styles.managerInput, styles.notesInput, code === 'ar' && styles.inputRTL]}
                      multiline
                    />
                  </View>
                ))}
                <Text style={[styles.fieldLabel, rtl && styles.textRTL]}>{text.priceLabel}</Text>
                <TextInput
                  accessibilityLabel={text.priceLabel}
                  keyboardType="decimal-pad"
                  value={priceInput}
                  onChangeText={setPriceInput}
                  style={styles.managerInput}
                />
                <Text style={[styles.fieldLabel, rtl && styles.textRTL]}>{text.imageUrl}</Text>
                <TextInput
                  accessibilityLabel={text.imageUrl}
                  autoCapitalize="none"
                  autoComplete="url"
                  keyboardType="url"
                  value={imageUrlInput}
                  onChangeText={setImageUrlInput}
                  style={styles.managerInput}
                />
                {formError && (
                  <Text accessibilityRole="alert" style={styles.managerError}>{text.requiredFields}</Text>
                )}
                <View style={[styles.formActions, rtl && styles.rowReverse]}>
                  <Pressable accessibilityRole="button" disabled={busy} onPress={saveProduct} style={styles.saveButton}>
                    <Text style={styles.saveButtonText}>{text.save}</Text>
                  </Pressable>
                  <Pressable accessibilityRole="button" onPress={() => setDraft(null)} style={styles.cancelButton}>
                    <Text style={styles.cancelButtonText}>{text.cancel}</Text>
                  </Pressable>
                </View>
                  </View>
                )}

                {catalog.map((product) => (
              <View key={product.id} style={[styles.managerRow, rtl && styles.rowReverse]}>
                <View style={styles.managerProductCopy}>
                  <Text style={[styles.managerProductName, rtl && styles.textRTL]}>
                    {product.name[language]} · {formatPrice(product.price)}
                  </Text>
                  {pendingDelete === product.id ? (
                    <Text style={[styles.deletePrompt, rtl && styles.textRTL]}>{text.confirmDelete}</Text>
                  ) : null}
                </View>
                <View style={styles.managerRowActions}>
                  {pendingDelete === product.id ? (
                    <>
                      <Pressable accessibilityRole="button" disabled={busy} onPress={() => deleteProduct(product.id)} style={styles.deleteButton}>
                        <Text style={styles.deleteButtonText}>{text.confirm}</Text>
                      </Pressable>
                      <Pressable accessibilityRole="button" onPress={() => setPendingDelete(null)} style={styles.cancelButton}>
                        <Text style={styles.cancelButtonText}>{text.cancel}</Text>
                      </Pressable>
                    </>
                  ) : (
                    <>
                      <Pressable accessibilityRole="button" onPress={() => startEditingProduct(product)} style={styles.editButton}>
                        <Text style={styles.editButtonText}>{text.edit}</Text>
                      </Pressable>
                      <Pressable accessibilityRole="button" onPress={() => setPendingDelete(product.id)} style={styles.removeButton}>
                        <Text style={styles.removeButtonText}>{text.delete}</Text>
                      </Pressable>
                    </>
                  )}
                </View>
              </View>
                ))}
              </>
            )}
          </View>
        )}

        <View style={styles.collection} onLayout={(event) => setCollectionOffset(event.nativeEvent.layout.y)}>
          <View style={[styles.sectionHeading, rtl && styles.rowReverse]}>
            <View>
              <Text style={[styles.sectionTitle, rtl && styles.textRTL]}>{text.collection}</Text>
              <Text style={[styles.sectionIntro, rtl && styles.textRTL]}>{text.collectionIntro}</Text>
            </View>
            <Text style={styles.productCount}>{String(catalog.length).padStart(2, '0')}</Text>
          </View>

          <View style={[styles.productGrid, compact && styles.productGridCompact, rtl && !compact && styles.productGridRTL]}>
            {catalog.map((product, index) => {
              const added = lastAdded === product.id;
              return (
                <View key={product.id} style={[styles.productCard, compact && styles.productCardCompact]}>
                  <View style={[styles.productArt, { backgroundColor: `${product.color}1C` }]}>
                    {product.image_url ? (
                      <Image source={{ uri: product.image_url }} style={styles.productPhoto} resizeMode="cover" />
                    ) : (
                      <>
                        <Text style={styles.productNumber}>{String(index + 1).padStart(2, '0')}</Text>
                        <View style={[styles.productBottleCap, { backgroundColor: product.color }]} />
                        <View style={[styles.productBottleNeck, { backgroundColor: `${product.color}B8` }]} />
                        <View style={[styles.productBottle, { borderColor: `${product.color}70` }]}>
                          <View style={[styles.productBottleLiquid, { backgroundColor: `${product.color}35` }]} />
                          <Text style={[styles.productBottleLabel, { color: product.color }]}>A</Text>
                        </View>
                        <View style={[styles.productBottleShadow, { backgroundColor: `${product.color}22` }]} />
                      </>
                    )}
                  </View>
                  <View style={styles.productInfo}>
                    <Text style={[styles.productName, rtl && styles.textRTL]}>{product.name[language]}</Text>
                    <Text style={[styles.productNotes, rtl && styles.textRTL]}>{product.notes[language]}</Text>
                    <View style={[styles.productBottom, rtl && styles.rowReverse]}>
                      <Text style={styles.productPrice}>{formatPrice(product.price)}</Text>
                      <Pressable
                        accessibilityRole="button"
                        accessibilityLabel={`${text.add}: ${product.name[language]}`}
                        onPress={() => addToBasket(product.id)}
                        style={[styles.addButton, added && styles.addButtonActive]}
                      >
                        <Text style={[styles.addButtonText, added && styles.addButtonTextActive]}>
                          {added ? '✓' : '+'}
                        </Text>
                      </Pressable>
                    </View>
                    <Text style={[styles.addHint, rtl && styles.textRTL]}>{added ? text.added : text.add}</Text>
                  </View>
                </View>
              );
            })}
          </View>

          {catalogLoading ? (
            <Text style={styles.demoNotice}>Loading…</Text>
          ) : catalogError ? (
            <Text accessibilityRole="alert" style={styles.managerError}>
              {catalogError === 'setup' ? text.setupError : `${text.storageError} (${catalogError})`}
            </Text>
          ) : catalog.length === 0 ? (
            <Text style={[styles.demoNotice, rtl && styles.textRTL]}>{text.noProducts}</Text>
          ) : null}
        </View>

        {itemCount > 0 && (
          <View style={styles.basketDetails}>
            <Text style={[styles.basketDetailsTitle, rtl && styles.textRTL]}>{text.bag}</Text>
            {basketItems.map(({ product, quantity }) => (
              <View key={product.id} style={[styles.basketLine, rtl && styles.rowReverse]}>
                <View style={styles.basketProductCopy}>
                  <Text style={[styles.basketProductName, rtl && styles.textRTL]}>
                    {product.name[language]}
                  </Text>
                  <Text style={[styles.basketProductPrice, rtl && styles.textRTL]}>
                    {formatPrice(product.price * quantity)}
                  </Text>
                </View>
                <View style={styles.quantityControls}>
                  <Pressable
                    accessibilityRole="button"
                    accessibilityLabel={text.remove}
                    onPress={() => decrementBasket(product.id)}
                    style={styles.quantityButton}
                  >
                    <Text style={styles.quantityButtonText}>−</Text>
                  </Pressable>
                  <Text style={styles.quantityText}>{quantity}</Text>
                  <Pressable
                    accessibilityRole="button"
                    accessibilityLabel={text.add}
                    onPress={() => addToBasket(product.id)}
                    style={styles.quantityButton}
                  >
                    <Text style={styles.quantityButtonText}>+</Text>
                  </Pressable>
                </View>
              </View>
            ))}
            <View style={[styles.basketDetailsTotal, rtl && styles.rowReverse]}>
              <Text style={[styles.basketTotalLabel, rtl && styles.textRTL]}>{text.bag}</Text>
              <Text style={styles.basketTotalValue}>{formatPrice(total)}</Text>
            </View>
          </View>
        )}

        <View style={[styles.footer, rtl && styles.rowReverse]}>
          <Text style={styles.footerBrand}>AVENZO PARFUMS</Text>
          <Text style={[styles.footerText, rtl && styles.textRTL]}>{text.footer}</Text>
          <Text style={styles.footerCountry}>MOROCCO · MAD</Text>
        </View>
      </ScrollView>

      {itemCount > 0 && (
        <View style={[styles.basketBar, compact && styles.basketBarCompact, rtl && !compact && styles.rowReverse]}>
          <View style={styles.basketCopy}>
            <Text style={[styles.basketTitle, rtl && styles.textRTL]}>{text.bag} · {itemCount} {text.items}</Text>
            <Text style={[styles.basketTotal, rtl && styles.textRTL]}>{formatPrice(total)}</Text>
          </View>
          <Pressable
            accessibilityRole="button"
            onPress={orderOnWhatsApp}
            style={[styles.orderButton, compact && styles.orderButtonCompact, rtl && !compact && styles.rowReverse]}
          >
            <Text style={styles.orderButtonText}>{text.order}</Text>
            <Text style={styles.orderArrow}>{rtl ? '←' : '→'}</Text>
          </Pressable>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  app: {
    flex: 1,
    backgroundColor: '#f8f6f1',
  },
  page: {
    width: '100%',
    maxWidth: 1160,
    alignSelf: 'center',
    paddingHorizontal: 30,
    paddingTop: 24,
    paddingBottom: 52,
  },
  pageCompact: {
    paddingHorizontal: 18,
    paddingTop: 16,
  },
  topBar: {
    minHeight: 54,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  topBarActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  topBarActionsCompact: {
    gap: 5,
  },
  managerToggle: {
    minHeight: 36,
    paddingHorizontal: 12,
    borderRadius: 3,
    borderWidth: 1,
    borderColor: '#d5d3c9',
    alignItems: 'center',
    justifyContent: 'center',
  },
  managerToggleText: {
    color: '#20382d',
    fontSize: 11,
    fontWeight: '600',
  },
  logo: {
    width: 145,
    height: 58,
  },
  logoCompact: {
    width: 112,
    height: 46,
  },
  languagePicker: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#efede6',
    padding: 3,
    borderRadius: 22,
  },
  languageButton: {
    minWidth: 38,
    height: 32,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 9,
  },
  languageButtonActive: {
    backgroundColor: '#21382e',
  },
  languageText: {
    color: '#68736c',
    fontSize: 11,
    fontWeight: '600',
  },
  languageTextActive: {
    color: '#fff',
  },
  hero: {
    minHeight: 390,
    marginTop: 25,
    paddingHorizontal: 46,
    paddingVertical: 42,
    backgroundColor: '#ecece4',
    borderRadius: 9,
    overflow: 'hidden',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  heroRTL: {
    flexDirection: 'row-reverse',
  },
  heroCompact: {
    minHeight: 0,
    paddingHorizontal: 23,
    paddingVertical: 28,
    flexDirection: 'column',
    alignItems: 'stretch',
  },
  heroCopy: {
    flex: 1,
    maxWidth: 520,
    zIndex: 1,
  },
  eyebrow: {
    color: '#9a7951',
    fontSize: 10,
    letterSpacing: 2.4,
    fontWeight: '700',
    marginBottom: 17,
  },
  headline: {
    color: '#20382d',
    fontSize: 45,
    lineHeight: 54,
    fontFamily: 'serif',
    maxWidth: 450,
  },
  headlineCompact: {
    fontSize: 36,
    lineHeight: 43,
  },
  intro: {
    color: '#68716b',
    fontSize: 14,
    lineHeight: 22,
    maxWidth: 400,
    marginTop: 17,
  },
  heroButton: {
    alignSelf: 'flex-start',
    backgroundColor: '#20382d',
    minHeight: 46,
    paddingHorizontal: 20,
    borderRadius: 3,
    marginTop: 24,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
  },
  heroButtonText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: '600',
  },
  heroArrow: {
    color: '#d8bd8c',
    fontSize: 16,
  },
  heroArt: {
    width: 310,
    height: 300,
    alignItems: 'center',
    justifyContent: 'center',
  },
  heroArtCompact: {
    width: '100%',
    height: 265,
    marginTop: 18,
  },
  managerPanel: {
    backgroundColor: '#fff',
    borderRadius: 5,
    marginTop: 20,
    paddingHorizontal: 20,
    paddingVertical: 18,
  },
  managerHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  managerTitle: {
    color: '#20382d',
    fontFamily: 'serif',
    fontSize: 24,
  },
  managerAddButton: {
    minHeight: 38,
    paddingHorizontal: 12,
    borderRadius: 3,
    backgroundColor: '#20382d',
    alignItems: 'center',
    justifyContent: 'center',
  },
  managerAddButtonText: {
    color: '#fff',
    fontSize: 11,
    fontWeight: '600',
  },
  managerNotice: {
    color: '#81847e',
    fontSize: 11,
    lineHeight: 16,
    marginTop: 10,
    marginBottom: 8,
  },
  adminOnlyNotice: {
    color: '#68716b',
    fontSize: 11,
    lineHeight: 16,
    marginBottom: 12,
  },
  managerError: {
    color: '#9b3b32',
    fontSize: 12,
    lineHeight: 17,
    marginTop: 9,
  },
  managerRow: {
    minHeight: 56,
    borderTopWidth: 1,
    borderTopColor: '#efede6',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
  },
  managerProductCopy: {
    flex: 1,
  },
  managerProductName: {
    color: '#283a30',
    fontSize: 13,
  },
  managerRowActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
  },
  editButton: {
    paddingHorizontal: 11,
    paddingVertical: 8,
    borderRadius: 3,
    backgroundColor: '#efede6',
  },
  editButtonText: {
    color: '#20382d',
    fontSize: 11,
    fontWeight: '600',
  },
  removeButton: {
    paddingHorizontal: 11,
    paddingVertical: 8,
  },
  removeButtonText: {
    color: '#9b3b32',
    fontSize: 11,
    fontWeight: '600',
  },
  deletePrompt: {
    color: '#9b3b32',
    fontSize: 11,
    marginTop: 4,
  },
  deleteButton: {
    paddingHorizontal: 10,
    paddingVertical: 8,
    borderRadius: 3,
    backgroundColor: '#9b3b32',
  },
  deleteButtonText: {
    color: '#fff',
    fontSize: 11,
    fontWeight: '600',
  },
  productForm: {
    backgroundColor: '#f8f6f1',
    marginVertical: 10,
    padding: 14,
    borderRadius: 4,
  },
  translationFields: {
    borderBottomWidth: 1,
    borderBottomColor: '#e4e1d9',
    paddingBottom: 12,
    marginBottom: 12,
  },
  languageFieldHeading: {
    color: '#9a7951',
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 1,
    marginBottom: 9,
  },
  fieldLabel: {
    color: '#59665d',
    fontSize: 11,
    marginBottom: 5,
  },
  managerInput: {
    minHeight: 40,
    borderWidth: 1,
    borderColor: '#dedbd2',
    backgroundColor: '#fff',
    borderRadius: 3,
    paddingHorizontal: 10,
    paddingVertical: 8,
    color: '#283a30',
    fontSize: 13,
    marginBottom: 10,
  },
  inputRTL: {
    textAlign: 'right',
    writingDirection: 'rtl',
  },
  notesInput: {
    minHeight: 60,
    textAlignVertical: 'top',
  },
  formActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 9,
    marginTop: 5,
  },
  saveButton: {
    minHeight: 38,
    paddingHorizontal: 14,
    borderRadius: 3,
    backgroundColor: '#20382d',
    alignItems: 'center',
    justifyContent: 'center',
  },
  saveButtonText: {
    color: '#fff',
    fontSize: 11,
    fontWeight: '600',
  },
  cancelButton: {
    paddingHorizontal: 10,
    paddingVertical: 8,
  },
  cancelButtonText: {
    color: '#68716b',
    fontSize: 11,
  },
  artHalo: {
    width: 265,
    height: 265,
    borderRadius: 140,
    backgroundColor: '#e3e1d7',
    position: 'absolute',
  },
  heroBottleCap: {
    width: 37,
    height: 19,
    backgroundColor: '#9a7951',
    borderTopLeftRadius: 4,
    borderTopRightRadius: 4,
    marginBottom: -1,
  },
  heroBottleNeck: {
    width: 32,
    height: 22,
    backgroundColor: '#bb9c6e',
  },
  heroBottle: {
    width: 132,
    height: 154,
    borderRadius: 17,
    borderWidth: 2,
    borderColor: '#aa8c61',
    backgroundColor: '#d5c4a3',
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  heroBottleShine: {
    width: 23,
    height: 117,
    backgroundColor: '#ffffff40',
    position: 'absolute',
    left: 16,
    top: 16,
    borderRadius: 13,
  },
  heroBottleLabel: {
    color: '#435247',
    fontSize: 14,
    fontWeight: '700',
    letterSpacing: 2,
  },
  heroBottleSmall: {
    color: '#766347',
    fontSize: 7,
    letterSpacing: 2,
    marginTop: 5,
  },
  heroShadow: {
    position: 'absolute',
    width: 155,
    height: 15,
    borderRadius: 20,
    backgroundColor: '#aaa89c66',
    bottom: 38,
    zIndex: -1,
  },
  artCaption: {
    color: '#93886f',
    fontSize: 8,
    letterSpacing: 2,
    marginTop: 17,
  },
  collection: {
    paddingTop: 53,
  },
  sectionHeading: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
    marginBottom: 22,
  },
  sectionTitle: {
    color: '#20382d',
    fontFamily: 'serif',
    fontSize: 31,
  },
  sectionIntro: {
    color: '#7d827b',
    fontSize: 13,
    marginTop: 5,
  },
  productCount: {
    color: '#9a7951',
    fontSize: 10,
    letterSpacing: 1,
    paddingBottom: 5,
  },
  productGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 16,
    justifyContent: 'space-between',
  },
  productGridRTL: {
    flexDirection: 'row-reverse',
  },
  productGridCompact: {
    flexDirection: 'column',
    gap: 12,
  },
  productCard: {
    width: '48%',
    maxWidth: 550,
    minWidth: 270,
    backgroundColor: '#fff',
    borderRadius: 5,
    overflow: 'hidden',
    marginBottom: 5,
  },
  productCardCompact: {
    width: '100%',
    minWidth: 0,
  },
  productArt: {
    height: 210,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  productPhoto: {
    width: '100%',
    height: '100%',
  },
  productNumber: {
    position: 'absolute',
    top: 17,
    left: 18,
    color: '#73756d',
    fontSize: 10,
    letterSpacing: 1,
  },
  productBottleCap: {
    width: 27,
    height: 14,
    borderTopLeftRadius: 3,
    borderTopRightRadius: 3,
    marginBottom: -1,
  },
  productBottleNeck: {
    width: 23,
    height: 18,
  },
  productBottle: {
    width: 91,
    height: 108,
    backgroundColor: '#f8f5ee',
    borderWidth: 1.5,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  productBottleLiquid: {
    position: 'absolute',
    bottom: 0,
    width: '100%',
    height: '48%',
  },
  productBottleLabel: {
    fontFamily: 'serif',
    fontSize: 28,
    fontWeight: '600',
  },
  productBottleShadow: {
    width: 105,
    height: 10,
    borderRadius: 15,
    marginTop: 8,
  },
  productInfo: {
    paddingHorizontal: 17,
    paddingTop: 14,
    paddingBottom: 13,
  },
  productName: {
    color: '#283a30',
    fontSize: 16,
    fontFamily: 'serif',
    fontWeight: '600',
  },
  productNotes: {
    color: '#81847e',
    fontSize: 11,
    lineHeight: 16,
    marginTop: 5,
    minHeight: 32,
  },
  productBottom: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 12,
  },
  productPrice: {
    color: '#20382d',
    fontSize: 14,
    fontWeight: '700',
  },
  addButton: {
    height: 34,
    minWidth: 38,
    paddingHorizontal: 10,
    borderRadius: 3,
    borderWidth: 1,
    borderColor: '#d5d3c9',
    alignItems: 'center',
    justifyContent: 'center',
  },
  addButtonActive: {
    backgroundColor: '#20382d',
    borderColor: '#20382d',
  },
  addButtonText: {
    color: '#20382d',
    fontSize: 18,
    lineHeight: 22,
  },
  addButtonTextActive: {
    color: '#fff',
    fontSize: 14,
  },
  addHint: {
    color: '#9a7951',
    fontSize: 10,
    marginTop: 2,
  },
  demoNotice: {
    color: '#8b8b82',
    fontSize: 11,
    textAlign: 'center',
    marginTop: 17,
  },
  basketDetails: {
    backgroundColor: '#fff',
    borderRadius: 5,
    marginTop: 28,
    paddingHorizontal: 20,
    paddingVertical: 16,
  },
  basketDetailsTitle: {
    color: '#20382d',
    fontFamily: 'serif',
    fontSize: 22,
    marginBottom: 8,
  },
  basketLine: {
    minHeight: 58,
    borderTopWidth: 1,
    borderTopColor: '#efede6',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  basketProductCopy: {
    flex: 1,
  },
  basketProductName: {
    color: '#283a30',
    fontSize: 13,
  },
  basketProductPrice: {
    color: '#81847e',
    fontSize: 11,
    marginTop: 3,
  },
  quantityControls: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 11,
  },
  quantityButton: {
    width: 30,
    height: 30,
    borderWidth: 1,
    borderColor: '#dedbd2',
    borderRadius: 3,
    alignItems: 'center',
    justifyContent: 'center',
  },
  quantityButtonText: {
    color: '#20382d',
    fontSize: 17,
  },
  quantityText: {
    color: '#283a30',
    fontSize: 12,
    minWidth: 12,
    textAlign: 'center',
  },
  basketDetailsTotal: {
    borderTopWidth: 1,
    borderTopColor: '#dedbd2',
    paddingTop: 13,
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  basketTotalLabel: {
    color: '#6f756f',
    fontSize: 12,
  },
  basketTotalValue: {
    color: '#20382d',
    fontSize: 15,
    fontWeight: '700',
  },
  footer: {
    borderTopWidth: 1,
    borderTopColor: '#e4e1d9',
    marginTop: 46,
    paddingTop: 20,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  footerBrand: {
    color: '#435247',
    fontSize: 9,
    fontWeight: '700',
    letterSpacing: 1.7,
  },
  footerText: {
    color: '#7d827b',
    fontSize: 11,
  },
  footerCountry: {
    color: '#9a7951',
    fontSize: 9,
    letterSpacing: 1,
  },
  basketBar: {
    width: '100%',
    maxWidth: 1160,
    alignSelf: 'center',
    minHeight: 78,
    paddingHorizontal: 30,
    paddingVertical: 12,
    backgroundColor: '#fff',
    borderTopWidth: 1,
    borderColor: '#e5e2d9',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  basketBarCompact: {
    paddingHorizontal: 18,
    gap: 10,
  },
  basketCopy: {
    flex: 1,
  },
  basketTitle: {
    color: '#6f756f',
    fontSize: 11,
  },
  basketTotal: {
    color: '#20382d',
    fontSize: 17,
    fontWeight: '700',
    marginTop: 2,
  },
  orderButton: {
    minHeight: 46,
    paddingHorizontal: 18,
    borderRadius: 3,
    backgroundColor: '#20382d',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
  },
  orderButtonCompact: {
    paddingHorizontal: 12,
  },
  orderButtonText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: '600',
  },
  orderArrow: {
    color: '#d8bd8c',
    fontSize: 16,
  },
  textRTL: {
    textAlign: 'right',
    writingDirection: 'rtl',
  },
  rowReverse: {
    flexDirection: 'row-reverse',
  },
});
