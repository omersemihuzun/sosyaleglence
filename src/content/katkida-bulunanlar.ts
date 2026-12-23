/**
 * Teşekkür duvarı: fikri ya da düzeltmesi siteye giren öneri sahiplerinin rumuzları (/oneri sayfasında görünür).
 *
 * Liste elle ve kürasyonla tutulur; otomatik dolmaz. Yalnızca öneriyi gönderirken kendi yazdığı rumuzu olan ve
 * önerisi gerçekten kullanılan kişiler eklenir. Gerçek ad, e-posta, bağlantı ya da uydurma isim eklenmez.
 * Nasıl ekleneceği `npm run oneriler -- --yardim` çıktısında anlatılır. Yeni rumuz listenin SONUNA eklenir.
 */
export const katkidaBulunanlar: readonly string[] = [];
