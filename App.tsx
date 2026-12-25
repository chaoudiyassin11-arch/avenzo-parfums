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

type Language = 'en' | 'fr' | 'ar';
type Product = {
  id: string;
  name: Record<Language, string>;
  notes: Record<Language, string>;
  price: number;
  color: string;
};

const whatsappNumber = '212630268342';

const initialProducts: Product[] = [
  {
    id: 'amber-01',
    name: { en: 'Amber No. 01', fr: 'Ambre N° 01', ar: 'عنبر رقم 01' },
    notes: {
      en: 'Warm amber · vanilla · sandalwood',
      fr: 'Ambre chaud · vanille · santal',
      ar: 'عنبر دافئ · فانيليا · خشب الصندل',
    },
    price: 249,
    color: '#bd8d5c',
  },
  {
    id: 'rose-02',
    name: { en: 'Rose No. 02', fr: 'Rose N° 02', ar: 'ورد رقم 02' },
    notes: {
      en: 'Damask rose · musk · soft woods',
      fr: 'Rose de Damas · musc · bois doux',
      ar: 'ورد دمشقي · مسك · أخشاب ناعمة',
    },
    price: 299,
    color: '#bb7773',
  },
  {
    id: 'oud-03',
    name: { en: 'Oud No. 03', fr: 'Oud N° 03', ar: 'عود رقم 03' },
    notes: {
      en: 'Smoky oud · spice · incense',
      fr: 'Oud fumé · épices · encens',
      ar: 'عود مدخن · توابل · بخور',
    },
    price: 349,
    color: '#8b684d',
  },
  {
    id: 'citrus-04',
    name: { en: 'Citrus No. 04', fr: 'Agrumes N° 04', ar: 'حمضيات رقم 04' },
    notes: {
      en: 'Bergamot · neroli · fresh musk',
      fr: 'Bergamote · néroli · musc frais',
      ar: 'برغموت · نيرولي · مسك منعش',
    },
    price: 229,
    color: '#c4a45f',
  },
];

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
    localOnly: 'Changes are saved only in this browser and will not appear for customers or on other devices.',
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
    storageError: 'Could not load or save this browser’s catalog. Your edits may not be saved.',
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
    localOnly: 'Les modifications sont enregistrées uniquement dans ce navigateur et ne seront visibles ni par les clients ni sur d’autres appareils.',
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
    storageError: 'Impossible de charger ou d’enregistrer le catalogue de ce navigateur. Vos modifications ne sont peut-être pas enregistrées.',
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
    localOnly: 'تُحفظ التعديلات في هذا المتصفح فقط، ولن تظهر للعملاء أو على الأجهزة الأخرى.',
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
    storageError: 'تعذر تحميل كتالوج هذا المتصفح أو حفظه. قد لا يتم حفظ تعديلاتك.',
  },
};

const languages: { code: Language; label: string }[] = [
  { code: 'en', label: 'EN' },
  { code: 'fr', label: 'FR' },
  { code: 'ar', label: 'عربي' },
];

function isCatalog(value: unknown): value is Product[] {
  return (
    Array.isArray(value) &&
    value.every(
      (item) =>
        item !== null &&
        typeof item === 'object' &&
        typeof item.id === 'string' &&
        item.name !== null &&
        typeof item.name === 'object' &&
        languages.every(({ code }) => typeof item.name[code] === 'string') &&
        item.notes !== null &&
        typeof item.notes === 'object' &&
        languages.every(({ code }) => typeof item.notes[code] === 'string') &&
        typeof item.price === 'number' &&
        Number.isFinite(item.price) &&
        item.price > 0 &&
        typeof item.color === 'string' &&
        /^#[0-9a-f]{6}$/i.test(item.color),
    )
  );
}

export default function App() {
  const { width } = useWindowDimensions();
  const compact = width < 640;
  const [language, setLanguage] = useState<Language>('en');
  const [basket, setBasket] = useState<Record<string, number>>({});
  const [catalog, setCatalog] = useState<Product[]>(initialProducts);
  const [catalogReady, setCatalogReady] = useState(false);
  const [storageError, setStorageError] = useState(false);
  const [managerOpen, setManagerOpen] = useState(false);
  const [draft, setDraft] = useState<Product | null>(null);
  const [priceInput, setPriceInput] = useState('');
  const [formError, setFormError] = useState(false);
  const [pendingDelete, setPendingDelete] = useState<string | null>(null);
  const [lastAdded, setLastAdded] = useState<string | null>(null);
  const [collectionOffset, setCollectionOffset] = useState(0);
  const scrollRef = useRef<ScrollViewInstance | null>(null);
  const text = copy[language];
  const rtl = language === 'ar';

  useEffect(() => {
    if (Platform.OS !== 'web') {
      setCatalogReady(true);
      return;
    }

    try {
      const saved = window.localStorage.getItem('avenzo-parfums-catalog');
      if (saved) {
        const parsed: unknown = JSON.parse(saved);
        if (!isCatalog(parsed)) {
          throw new Error('Saved catalog has an invalid format');
        }
        setCatalog(parsed);
      }
      setCatalogReady(true);
    } catch {
      setStorageError(true);
    }
  }, []);

  useEffect(() => {
    if (Platform.OS !== 'web' || !catalogReady) return;
    try {
      window.localStorage.setItem('avenzo-parfums-catalog', JSON.stringify(catalog));
      setStorageError(false);
    } catch {
      setStorageError(true);
    }
  }, [catalog, catalogReady]);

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

  const startNewProduct = () => {
    setDraft({
      id: `product-${Date.now()}`,
      name: { en: '', fr: '', ar: '' },
      notes: { en: '', fr: '', ar: '' },
      price: 0,
      color: '#bd8d5c',
    });
    setPriceInput('');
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
    setFormError(false);
    setPendingDelete(null);
  };

  const saveProduct = () => {
    if (!draft) return;
    const price = Number(priceInput);
    const hasTranslations = languages.every(
      ({ code }) => draft.name[code].trim() && draft.notes[code].trim(),
    );
    if (!hasTranslations || !Number.isFinite(price) || price <= 0) {
      setFormError(true);
      return;
    }

    const savedProduct = { ...draft, price };
    setCatalog((current) =>
      current.some((product) => product.id === savedProduct.id)
        ? current.map((product) => (product.id === savedProduct.id ? savedProduct : product))
        : [...current, savedProduct],
    );
    setDraft(null);
    setFormError(false);
  };

  const deleteProduct = (id: string) => {
    setCatalog((current) => current.filter((product) => product.id !== id));
    setBasket((current) => {
      const { [id]: _removed, ...remaining } = current;
      return remaining;
    });
    setPendingDelete(null);
    if (draft?.id === id) setDraft(null);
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
            {Platform.OS === 'web' && (
              <Pressable
                accessibilityRole="button"
                onPress={() => {
                  setManagerOpen((open) => !open);
                  setDraft(null);
                  setFormError(false);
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

        {managerOpen && Platform.OS === 'web' && (
          <View style={styles.managerPanel}>
            <View style={[styles.managerHeader, rtl && styles.rowReverse]}>
              <Text style={[styles.managerTitle, rtl && styles.textRTL]}>{text.managerTitle}</Text>
              <Pressable accessibilityRole="button" onPress={startNewProduct} style={styles.managerAddButton}>
                <Text style={styles.managerAddButtonText}>+ {text.addProduct}</Text>
              </Pressable>
            </View>
            <Text style={[styles.managerNotice, rtl && styles.textRTL]}>{text.localOnly}</Text>
            {storageError && (
              <Text accessibilityRole="alert" style={[styles.managerError, rtl && styles.textRTL]}>
                {text.storageError}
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
                {formError && (
                  <Text accessibilityRole="alert" style={styles.managerError}>{text.requiredFields}</Text>
                )}
                <View style={[styles.formActions, rtl && styles.rowReverse]}>
                  <Pressable accessibilityRole="button" onPress={saveProduct} style={styles.saveButton}>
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
                      <Pressable accessibilityRole="button" onPress={() => deleteProduct(product.id)} style={styles.deleteButton}>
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
          </View>
        )}

        <View style={styles.collection} onLayout={(event) => setCollectionOffset(event.nativeEvent.layout.y)}>
          <View style={[styles.sectionHeading, rtl && styles.rowReverse]}>
            <View>
              <Text style={[styles.sectionTitle, rtl && styles.textRTL]}>{text.collection}</Text>
              <Text style={[styles.sectionIntro, rtl && styles.textRTL]}>{text.collectionIntro}</Text>
            </View>
            <Text style={styles.productCount}>
              {String(catalog.length).padStart(2, '0')} / {String(catalog.length).padStart(2, '0')}
            </Text>
          </View>

          <View style={[styles.productGrid, compact && styles.productGridCompact, rtl && !compact && styles.productGridRTL]}>
            {catalog.map((product, index) => {
              const added = lastAdded === product.id;
              return (
                <View key={product.id} style={[styles.productCard, compact && styles.productCardCompact]}>
                  <View style={[styles.productArt, { backgroundColor: `${product.color}1C` }]}>
                    <Text style={styles.productNumber}>0{index + 1}</Text>
                    <View style={[styles.productBottleCap, { backgroundColor: product.color }]} />
                    <View style={[styles.productBottleNeck, { backgroundColor: `${product.color}B8` }]} />
                    <View style={[styles.productBottle, { borderColor: `${product.color}70` }]}>
                      <View style={[styles.productBottleLiquid, { backgroundColor: `${product.color}35` }]} />
                      <Text style={[styles.productBottleLabel, { color: product.color }]}>A</Text>
                    </View>
                    <View style={[styles.productBottleShadow, { backgroundColor: `${product.color}22` }]} />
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

          <Text style={[styles.demoNotice, rtl && styles.textRTL]}>{text.demo}</Text>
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
