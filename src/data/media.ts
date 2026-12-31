// Central Media Registry (Option C: Local WebP in public/media/ + Verified Archival CDN URLs)
// To switch any photo to a local WebP file: drop the original image into /media-inbox/,
// run `npm run optimize-media`, and point the key below to `./media/<name>.webp`.

export const MEDIA: Record<string, string> = {
  "shub1926Full": "./media/shub_1926_full.webp",
  "olgaSaraFull": "./media/olga_sara_full.webp",
  "shubFamily1950s": "./media/shub_family_1950s_full.webp",
  "israelShub1926": "./media/israel_shub_1926.webp",
  "saraShub1950s": "./media/sara_shub_1950s.webp",
  "saraShub1926": "./media/sara_shub_1926.webp",
  "olgaShub1950s": "./media/olga_shub_1950s.webp",
  "bronyaShub1950s": "./media/bronya_shub_1950s.webp",
  "vityaLevin1950s": "./media/vitya_levin_1950s.webp",
  "grandma1926": "./media/grandma_1926.webp",
  "doc1942": "https://assets.yadvashem.org/image/upload/t_f_image/f_auto/q_auto/v1/remote_media/documentation4/2/microfilm2/production/pdf/jm/m33/5267268_08041991/00261.jpg?_a=DAKMO2FAZAA0",
  "pot1996": "https://assets.yadvashem.org/image/upload/t_f_image/f_auto/q_auto/v1/remote_media/arch1_yadvashem/23031226_334_5453/69.jpg?_a=DAKMO2FAZAA0",
  "graveBoris": "https://s3-eu-west-1.amazonaws.com/coridotombimages/Medium/2B/2BDC9630-E2F6-4B1E-B00D-CE6BFEDA99F4_hzF25L4JNp.jpeg",
  "graveMikhail": "https://s3-eu-west-1.amazonaws.com/coridotombimages/Medium/8B/8B74659E-E040-40B3-9CF2-91C7A6D07175_gJTqHiH5v9.jpg",
  "kobzar1880": "https://commons.wikimedia.org/wiki/Special:FilePath/Ostap_Veresai_Pandora_um_1880_pho04952.jpg?width=800",
  "bykhovSyn": "https://commons.wikimedia.org/wiki/Special:FilePath/Bykhov_Synagogue_(aerial_view)_01.jpg?width=800",
  "tzemach": "https://commons.wikimedia.org/wiki/Special:FilePath/Tzemachtzedek2.jpg?width=800",
  "vilnius": "https://commons.wikimedia.org/wiki/Special:FilePath/Vilnius_city.jpg?width=800",
  "simferopol": "https://commons.wikimedia.org/wiki/Special:FilePath/Simferopol.jpg?width=800",
  "shchedrin1914": "https://kehilalinks.jewishgen.org/Scadryn/FamilyPics/dobrushin.jpg",
  "shchedrinMon": "https://kehilalinks.jewishgen.org/Scadryn/rabkin-photos/slide1.jpg",
  "shchedrinStreet": "https://kehilalinks.jewishgen.org/Scadryn/rabkin-photos/slide8.jpg",
  "steblivRiver": "https://commons.wikimedia.org/wiki/Special:FilePath/%D0%A3_%D1%86%D0%B5%D0%BD%D1%82%D1%80%D1%96_%D0%A1%D1%82%D0%B5%D0%B1%D0%BB%D0%B5%D0%B2%D0%B0.jpg?width=800",
  "steblev1913": "https://myshtetl.org/vostok/images/steblev_01.jpg",
  "erenburgEli": "https://kehilalinks.jewishgen.org/Scadryn/FamilyPics/erenburg_eli.jpg",
  "nickSheri": "https://thaifaproject.weebly.com/uploads/2/5/0/9/25097529/1417437468.png"
};

export const FEEDBACK_CONFIG = {
  "webhookUrl": "",
  "emailTo": "maxkobzer@gmail.com",
  "subjectTag": "[Kobzar-Tree-Fix]"
};

export function resolveMedia(mediaKey?: string, directUrl?: string): string {
  if (directUrl) return directUrl;
  if (mediaKey && MEDIA[mediaKey]) return MEDIA[mediaKey];
  if (mediaKey && (mediaKey.startsWith('./') || mediaKey.startsWith('/') || mediaKey.startsWith('http'))) {
    return mediaKey;
  }
  return '';
}
