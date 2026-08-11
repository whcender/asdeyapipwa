# Asde Takip

Mobil öncelikli iş, müşteri ve ödeme takip PWA'sı.

## Çalıştırma

```bash
npm install
npm run dev
```

Uygulama `http://localhost:3000` adresinde açılır.

- Kullanıcı adı: `admin`
- Şifre: `asdeyapi1234`

Supabase değişkenleri yokken veriler tarayıcının `localStorage` alanında tutulur ve örnek verilerle başlar.

## Supabase bağlantısı

1. `supabase/schema.sql` dosyasını Supabase SQL Editor'da çalıştırın.
2. `.env.example` dosyasını `.env.local` olarak kopyalayın.
3. Proje URL ve anon key değerlerini ekleyin.
4. Geliştirme sunucusunu yeniden başlatın.

> Not: Verilen RLS politikaları iki kişilik kapalı kullanım için basit başlangıç ayarıdır. Uygulama internete açılacaksa Supabase Auth ve kullanıcı bazlı RLS eklenmelidir.

## Supabase Keep Alive

Vercel Cron her gün `/api/keep-alive` endpoint'ini çağırarak Supabase'e hafif, salt okunur sorgular gönderir. Vercel Production ortamına güçlü bir `CRON_SECRET` ekleyin.

Eğer anon key RLS nedeniyle sorgu atamıyorsa, yalnızca sunucu tarafında kullanılacak `SUPABASE_SERVICE_ROLE_KEY` environment değişkenini Vercel Production'a ekleyin. Bu anahtarı `NEXT_PUBLIC_` ile tanımlamayın ve kaynak koda yazmayın.
