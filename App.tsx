import { StatusBar } from 'expo-status-bar';
import { useMemo, useRef, useState } from 'react';
import {
  Alert,
  Image,
  Linking,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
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

const products: Product[] = [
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
  },
};

const languages: { code: Language; label: string }[] = [
  { code: 'en', label: 'EN' },
  { code: 'fr', label: 'FR' },
  { code: 'ar', label: 'عربي' },
];

export default function App() {
  const { width } = useWindowDimensions();
  const compact = width < 640;
  const [language, setLanguage] = useState<Language>('en');
  const [basket, setBasket] = useState<Record<string, number>>({});
  const [lastAdded, setLastAdded] = useState<string | null>(null);
  const [collectionOffset, setCollectionOffset] = useState(0);
  const scrollRef = useRef<ScrollViewInstance | null>(null);
  const text = copy[language];
  const rtl = language === 'ar';

  const basketItems = useMemo(
    () =>
      products
        .filter((product) => (basket[product.id] ?? 0) > 0)
        .map((product) => ({ product, quantity: basket[product.id] })),
    [basket],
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

        <View style={styles.collection} onLayout={(event) => setCollectionOffset(event.nativeEvent.layout.y)}>
          <View style={[styles.sectionHeading, rtl && styles.rowReverse]}>
            <View>
              <Text style={[styles.sectionTitle, rtl && styles.textRTL]}>{text.collection}</Text>
              <Text style={[styles.sectionIntro, rtl && styles.textRTL]}>{text.collectionIntro}</Text>
            </View>
            <Text style={styles.productCount}>04 / 04</Text>
          </View>

          <View style={[styles.productGrid, compact && styles.productGridCompact, rtl && !compact && styles.productGridRTL]}>
            {products.map((product, index) => {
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
