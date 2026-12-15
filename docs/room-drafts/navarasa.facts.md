# Navarasa catalog: fact sheet

Checks `src/lib/navarasa/catalog.ts` (name, sthayibhava, colour, presiding deity, and the abhinaya cue) against primary and scholarly sources. Every source below was opened and the quoted passage read by the researcher (texts fetched with curl from archive.org and GRETIL, saved locally, searched, and read in context). Nothing is cited from a search snippet.

**Numbering.** Verse numbers for Natya Shastra ch. 6 are those of GRETIL's e-text (`bhn_6.N`), which are the same as Ghosh's own numbers and as the numbers printed in the Gaekwad Oriental Series (GOS, Baroda) edition for the verses checked (6.42-45). The Kavyamala (Bombay) numbers differ: Ghosh's concordance gives the deity verses (6.44-45) as Kavyamala 49-50. Where a passage is prose in the original (the rasa definitions with their anubhavas), there is no verse number; the locator is the rasa's paragraph, "ch. 6, prose on the X rasa, between 6.45 and 6.83".

**Quotes.** Sanskrit quotes are copied from the GRETIL transliteration. English quotes are Ghosh's, copied from the archive.org OCR; stray OCR noise inside a quote is kept as read, and line-end hyphens are joined. OCR text of Devanagari is poor, so Devanagari quotes are marked "(OCR)" and kept to the clauses that read cleanly. Page numbers for Ghosh and the GOS volume come from OCR running heads; check them against the scan before printing a page number on the site.

## Sources

| id | Full reference | URL | Tier |
| --- | --- | --- | --- |
| ns-gretil | Bharata, *Nāṭyaśāstra* 1-16, 18-30, 33, 35-37, Sanskrit e-text, input by Padmakar Dadegaonkar, Sowmya Krishnapur and Haresh Bakshi; GRETIL, SUB Göttingen, version of 2020-07-31. Base edition is not named in the file; its verse numbering matches Ghosh and the GOS for ch. 6. | https://gretil.sub.uni-goettingen.de/gretil/corpustei/transformations/plaintext/sa_bharata-nATyazAstra-1-1618-303335-37.txt | T1 |
| natya-shastra-ghosh | Manomohan Ghosh (trans.), *The Natyasastra: a treatise on Hindu dramaturgy and histrionics ascribed to Bharata-Muni*, vol. 1 (chs. I-XXVII), Bibliotheca Indica 272, Asiatic Society (Royal Asiatic Society of Bengal), Calcutta. Preface dated 25 Nov 1950; the archive.org record says 1950. `content/sources.json` says 1951. | https://archive.org/details/dli.csl.6367 | T1 |
| abhinavabharati | Abhinavagupta, *Abhinavabharati* on the *Nāṭyaśāstra*, vol. 1, ed. M. Ramakrishna Kavi, rev. K. S. Ramaswami Sastri, 2nd ed., Gaekwad's Oriental Series, Baroda, 1926 (archive.org record: "Natyasastra Of Bharatamuni, vol. 1, ed. 2"). Devanagari OCR. | https://archive.org/details/in.ernet.dli.2015.553623 | T1 |
| sd-1936 | Viśvanātha Kavirāja, *Sāhityadarpaṇa*, Sanskrit text with commentary, ed. 1936 (archive.org record; editor and press not stated). Chapter 3 (tṛtīyaḥ pariccheda) opened at the śānta definition. Devanagari OCR. | https://archive.org/details/SahityadarpanaByVisvanathaKaviraja1936 | T1 |
| sd-calcutta | Viśvanātha, *Sāhityadarpaṇa* with Rāmacaraṇa Tarkavāgīśa's commentary, ed. Jīvānanda Vidyāsāgara, Calcutta (the cover says Calcutta; the archive.org record says Nirnaya Sagar Press, 1915, so the imprint is uncertain). Devanagari OCR; used as a second reading of 3.245-246. | https://archive.org/details/in.ernet.dli.2015.495377 | T1 |
| masson-patwardhan-1969 | J. L. Masson and M. V. Patwardhan, *Śāntarasa and Abhinavagupta's Philosophy of Aesthetics*, Bhandarkar Oriental Series 9, Bhandarkar Oriental Research Institute, Poona, 1969. Scan on archive.org (OCR; printed page numbers are not legible in the OCR text, so locators are by section and quoted anchor). | https://archive.org/details/pxfx-santarasa-and-abhinavaguptas-philosophy-of-aesteht | T2 |
| senani-nsastra | N. Siva Senani, "Nāṭyaśāstra", ch. 22 in *Vedic, epic and puranic culture of India*, INFLIBNET e-book (UGC), ICP05. | https://ebooks.inflibnet.ac.in/icp05/chapter/na%E1%B9%ADyasastra/ | T2 |

## Facts: name, sthayibhava, colour, deity (the eight rasas)

| # | Fact | Source | Locator | Quote |
| --- | --- | --- | --- | --- |
| 1 | The Natya Shastra names exactly eight rasas, in the order the catalog uses | ns-gretil | NS 6.15 | "śṛṅgārahāsyakaruṇā raudravīrabhayānakāḥ / bībhatsādbhutasaṃjñau cetyaṣṭau nāṭye rasāḥ smṛtāḥ" |
| 1b | (same, translation) | natya-shastra-ghosh | NS 6.15, Ghosh p. 102 | "Erotic (srhgara), Comic (basya), Pathetic (karunrt) Furious (raudra), Heroic (vim), Terrible (bliayanalca) Odious ( libhatsa ) and Marvellous (adbhuta)." |
| 2 | The eight sthayibhavas: rati, hasa, shoka, krodha, utsaha, bhaya, jugupsa, vismaya | ns-gretil | NS 6.17 | "ratihāsaśca śokaśca krodhotsāhau bhayaṃ tathā / jugupsā vismayaśceti sthāyibhāvāḥ prakīrtitāḥ" |
| 2b | (same, translation) | natya-shastra-ghosh | NS 6.17, Ghosh p. 102 | "love, mirth, sorrow, anger, energy, terror, disgust and astonishment." |
| 3 | Shringara: sthayibhava rati | ns-gretil | ch. 6, prose on śṛṅgāra | "tatra śṛṅgāro nāma ratisthāyibhāvaprabhavaḥ" |
| 4 | Hasya: sthayibhava hasa | ns-gretil | ch. 6, prose on hāsya | "atha hāsyo nāma hāsasthāyibhāvātmakaḥ" |
| 5 | Karuna: sthayibhava shoka | ns-gretil | ch. 6, prose on karuṇa | "atha karuṇo nāma śokasthāyibhāvaprabhavaḥ" |
| 6 | Raudra: sthayibhava krodha | ns-gretil | ch. 6, prose on raudra | "atha raudro nāma krodhasthāyibhāvātmako" |
| 7 | Vira: sthayibhava utsaha; belongs to the "superior type" of person | ns-gretil | ch. 6, prose on vīra | "atha vīro nāmottamaprakṛtirutsāhātmakaḥ" |
| 8 | Bhayanaka: sthayibhava bhaya | ns-gretil | ch. 6, prose on bhayānaka | "atha bhayānako nāma bhayasthāyibhāvātmakaḥ" |
| 9 | Bibhatsa: sthayibhava jugupsa | ns-gretil | ch. 6, prose on bībhatsa | "atha bībhatso nāma jugupsāsthāyibhāvātmakaḥ" |
| 10 | Adbhuta: sthayibhava vismaya | ns-gretil | ch. 6, prose on adbhuta | "athādbhuto nāma vismayasthāyibhāvātmakaḥ" |
| 11 | Colours of the eight: śyāma, sita (white), kapota, rakta, gaura, kṛṣṇa, nīla, pīta, in the catalog's order | ns-gretil | NS 6.42-43 | "śyāmo bhavati śṛṅgāraḥ sito hāsyaḥ prakīrtitaḥ / kapotaḥ karuṇaścaiva rakto raudraḥ prakīrtitaḥ" and "gauro vīrastu vijñeyaḥ kṛṣṇaścaiva bhayānakaḥ / nīlavarṇastu bībhatsaḥ pītaścaivādbhutaḥ smṛtaḥ" |
| 11b | (same, Ghosh's English for the last four and for gaura) | natya-shastra-ghosh | NS 6.42-43, Ghosh pp. 107-108 | "the Heroic (Sentiment) light orange (gaum), the Terrible (Sentiment) black, the Odious (Senti-ment) blue and the Marvellous (Sentiment) yellow." (OCR "gaum" = gaura; Ghosh renders gaura "light orange".) |
| 12 | Deities: Shringara Vishnu; Hasya Pramathas; Raudra Rudra; Karuna Yama; Bibhatsa Mahakala; Bhayanaka Kala; Vira Mahendra; Adbhuta Brahma | ns-gretil | NS 6.44-45 | "śṛṅgāro viṣṇudevatyo hāsyaḥ pramathadaivataḥ / raudro rudrādhidaivatyaḥ karuṇo yamadaivataḥ" and "bībhatsasya mahākālaḥ kāladevo bhayānakaḥ / vīro mahendradevaḥ syādadbhuto brahmadaivataḥ" |
| 12b | (same, translation; Ghosh identifies Mahakala with Siva and Kala with Yama) | natya-shastra-ghosh | NS 6.44-45, Ghosh p. 108 | "Visnu is the god of the Erotic, Pramathas of the Comic, Rudra of the Furious, Yama of the Pathetic, Siva (Maha-kala), of the Odious, Yama (Kala) of the Terrible, India of the Heroic, and Brahman of the Marvellous Sentiments." (OCR "India" = Indra.) |
| 12c | (same verses in the Gaekwad edition, with Abhinava's gloss on Mahakala and Mahendra) | abhinavabharati | GOS vol. 1, ed. 2, on NS 6.42-45, p. 299 (OCR running head) | "महाकालोऽपि दैवतमिति शेषः" (OCR) and "महेन्द्रस्त्रैलोक्यराजः" (OCR) |

## Facts: shanta (the ninth rasa)

| # | Fact | Source | Locator | Quote |
| --- | --- | --- | --- | --- |
| 13 | The Natya Shastra's own count at the close of the rasa chapter is eight | ns-gretil | NS 6.83 | "evamete rasā jñeyāstvaṣṭau lakṣaṇalakṣitāḥ" |
| 13b | (same, translation) | natya-shastra-ghosh | NS 6.83, Ghosh p. 117 | "These are the eight Sentiments and their definitions" |
| 14 | In the GRETIL text the śānta passage sits inside square brackets, numbered 6.82*1-5 (starred, i.e. outside the main verse count), just before 6.83 | ns-gretil | ch. 6, between 6.82 and 6.83 | "[atha śānto nāma śamasthāyibhāvātmako mokṣapravartakaḥ |" |
| 14b | Ghosh footnotes that the Bombay (Kavyamala) edition adds a passage on śānta here and calls it spurious; the OCR of the word after "on" is garbled | natya-shastra-ghosh | note to NS 6.82, Ghosh p. 117 | "B. adds here a spurious passage on" (OCR garbled after "on"; reads "mnta msa", presumably "santa rasa") |
| 14c | Ghosh's note to 6.15 records that later writers on poetics add one more rasa, Santa (OCR fragment only) | natya-shastra-ghosh | note to NS 6.15, Ghosh p. 102 | "add one more rasa ( Santa )" (OCR; the start of the sentence is lost) |
| 15 | Abhinavagupta: some read "nine rasas" and some (the denyers of śānta) read "eight"; he treats nine as a variant reading | masson-patwardhan-1969 | Introduction, discussion of the śāntarasa section of the A.Bh. | "ye punar nava rasā iti paṭhanti, thereby clearly suggesting that this was a pathüntara, and not an established part of the text." (OCR; Masson and Patwardhan's gloss on Abhinava; "pathüntara" = pāṭhāntara) |
| 15b | Abhinava himself calls it an old-manuscript reading: in the older books the śānta definition follows "sthāyibhāvān rasatvam upaneṣyāmaḥ" | abhinavabharati | GOS vol. 1, ed. 2, ch. 6, p. 333 (OCR running head) | "तसादस्ति शान्तो रसः" (OCR) "तथा च चिरन्तनपुस्तकेषु" (OCR) |
| 15c | Abhinava's own heading for the discussion, and his footnote that some manuscripts lack the śānta text | abhinavabharati | GOS vol. 1, ed. 2, ch. 6, pp. 332-333 | "अथ शान्तरसविचारः" (OCR); footnote "पुस्तकेषु शन्तरसम्रन्थो नास्ति" (OCR) |
| 15d | A modern textbook chapter says eight rasas, or nine if one follows Abhinavagupta | senani-nsastra | section on Rasa | "There are eight Rasas (or nine Rasas including Śāntarasa, if one follows the text of Abhinavagupta)" |
| 16 | Shanta's sthayibhava is shama; it "belongs to the very best of men" | sd-1936 | Sāhityadarpaṇa 3.245 (chapter 3, tṛtīyaḥ pariccheda) | "शान्तः शमस्थायिभाव उत्तमप्रकृतिर्मतः" (OCR of the page reads "शान्तः श्चमयायिमाव उत्तमप्रकृति्मतः ॥ २४५ ॥") |
| 16b | (second reading of the same verse) | sd-calcutta | ch. 3, same verse (verse number not printed in the OCR) | "शान्तः शमस्थायिभाव उत्तम प्रक्रतिम॑तः।" (OCR) |
| 16c | (same, English) | masson-patwardhan-1969 | Appendix, translation of the śānta definition (running head "APPENDIX 67"; the page number is damaged in the OCR) | "Santarasa has calmness (Sama) as its basic mood. It belongs to the very best of men." |
| 17 | Shanta's colour in Sāhityadarpaṇa: white like kunda (jasmine) and the moon | sd-1936 | Sāhityadarpaṇa 3.246 (the OCR prints the number as "२५६") | "न्देन्दुसुन्दरच्छायः श्रीनारायणद वतः" (OCR; the first syllable "कु" and the "दै" are lost in the scan) |
| 17b | (second reading, clearer) | sd-calcutta | ch. 3, same verse | "कुन्दं न्ुसुन्दरच्छायः श्ौनारायणदेवतः" (OCR) |
| 17c | (same, English) | masson-patwardhan-1969 | Appendix, same passage | "It has the white complexion of the Kunda (jasmine) and the moon, and the revered Narayana as its presiding deity." |
| 18 | Shanta's deity in Sāhityadarpaṇa: Śrī-Nārāyaṇa (same verse as 17, second half) | sd-calcutta | ch. 3, same verse | "श्ौनारायणदेवतः" (OCR) |
| 19 | COLOUR DISAGREEMENT. Abhinava reports that the shānta-advocates read the colour verse differently, giving shānta "svaccha" (clear/white) and adbhuta "pīta"; the OCR of the Abhinavabharati line is too garbled to quote, so the reading rests on Masson and Patwardhan | masson-patwardhan-1969 | Notes (footnote 4, in the notes on Abhinava's remarks on the dima and raudra; page not legible) | "The colour of ‘dnta is scaccha ( Vol, I, p. 298—s vacchapitau samadbhutau)," (OCR; read: śānta, svaccha, svacchapītau samadbhutau) |
| 20 | DEITY DISAGREEMENT. Abhinava, on NS 6.45, reports that some śānta-advocates read the deity verse with Buddha for śānta and the lotus-born (Brahma) for adbhuta, and glosses Buddha as "the Jina" or "the awakened" | abhinavabharati | GOS vol. 1, ed. 2, on NS 6.45, p. 299 (OCR running head) | "वृद्धः शान्तेऽच्जजोऽद्धते ' इति शान्तवादिनः केचिःपटन्ति" (OCR; Masson prints it as बुद्धः शान्तेऽब्जजोऽद्भुते) |
| 20b | (same, as quoted and discussed by Masson and Patwardhan) | masson-patwardhan-1969 | Introduction, note on NS VI.45 (G.O.S. p. 299) | "there is Abhi-navu’s odd remark that some who believe in Sdutarasa add the Buddha as tho devata" (OCR; read: Abhinava's ... Śāntarasa ... the devatā) |
| 20c | Masson and Patwardhan call this a quotation "from a different (and untraced) source" that "need not agree with the NS" | masson-patwardhan-1969 | Notes on the eight gods passage (the text cites NŚ VI.44, vol. I p. 299; page not legible) | "this is a quotation from a different (and untraced) source, it need not agree with the WS" (OCR; "WS" = NŚ) |
| 21 | The vulgate NS verses on colour and deity (6.42-45, fact 11 and 12) name no colour or deity for shānta; the eight-verse lists end with adbhuta | ns-gretil | NS 6.42-45 | (absence; read the full verses in 11 and 12) |

## Facts: how each rasa is acted (anubhavas), for the replacement cue text

The Natya Shastra's own wording is "anubhāvair abhinayaḥ prayoktavyaḥ" ("it should be acted/represented by the anubhavas ..."). For each rasa the prose gives a list, and the verse that follows (marked V) gives a second list. Only what the text says is listed; there is no ch. 6 mention of any hasta (hand-pose) name for any rasa.

| # | Rasa | Source | Locator | Quote |
| --- | --- | --- | --- | --- |
| 22 | Shringara (union) | ns-gretil | ch. 6, prose on śṛṅgāra | "nayanacāturyabhrūkṣepakaṭākṣasañcāralalitamadhurāṅgahāravākyādibhiranubhāvairabhinayaḥ prayoktavyaḥ" |
| 22b | | natya-shastra-ghosh | Ghosh p. 109 | "clever movement, of eyes, eyebrows, glances, soft and delicate movement of limbs, and sweet wouL" (OCR; "wouL" = words) |
| 22c | Shringara, V | ns-gretil | NS 6.48 | "nayanavadanaprasādaiḥ smitamadhuravacodhṛtipramodaiśca / madhuraiścāṅgavihāraistasyābhinayaḥ prayoktavyaḥ" |
| 22d | | natya-shastra-ghosh | NS 6.47-48, Ghosh p. 109 | "serenity of the eyes and the face, sweet and smiling words, satisfaction and delight, and graceful movements of the limbs." |
| 23 | Hasya | ns-gretil | ch. 6, prose on hāsya | "tasyoṣṭhanāsākapolaspandanadṛṣṭivyākośākuñcanasvedāsyarāgapārśvagrahaṇādibhiranubhāvairabhinayaḥ prayoktavyaḥ" |
| 23b | | natya-shastra-ghosh | Ghosh p. 110 (OCR running heads put this between pp. 109 and 111) | "the throbbing of the lips, the nose and the cheek, opening the eyes wide or contracting them, perspiration, colour of the face, and taking hold of the sides." |
| 23c | Hasya, the graded laughs (smile, laughter) | ns-gretil | NS 6.54 and 6.55 | "īṣadvikasitairgaṇḍaiḥ kaṭākṣaiḥ sauṣṭhavānvitaiḥ" (smita, 6.54); "utphullānananetraṃ tu gaṇḍairvikasitairatha" (hasita, 6.55) |
| 24 | Karuna | ns-gretil | ch. 6, prose on karuṇa | "tasyāśrupātaparidevanamukhaśoṣaṇavaivarṇyasrastagātratāniśśvāsasmṛtilopādibhiranubhāvairabhinayaḥ prayoktavyaḥ" |
| 24b | | natya-shastra-ghosh | Ghosh p. 112 | "shedding tears, lamentation, dryness of the mouth, change of colour, drooping limbs, being out of breath, loss of memory and the like." |
| 24c | Karuna, V | ns-gretil | NS 6.63 | "sasvanaruditairmohāgamaiśca paridaivatairvilapitaiśca / abhineyaḥ karuṇaraso dehāyāsābhighātaiśca" |
| 25 | Raudra | ns-gretil | ch. 6, prose on raudra | "raktanayanabhrukuṭikaraṇadantoṣṭhapīḍanagaṇḍasphuraṇahastāgraniṣpeṣādiranubhāvairabhinayaḥ prayoktavyaḥ" |
| 25b | | natya-shastra-ghosh | Ghosh p. 113 | "red eyes, knitting of eyebrow s, defiance, biting of the lips, movement of the cheeks, pressing one hand with the other, and the like." |
| 26 | Vira (the anubhavas are qualities, not facial or hand cues) | ns-gretil | ch. 6, prose on vīra | "tasya sthairyadhairyaśauryatyāgavaiśāradyādibhiranubhāvairabhinayaḥ prayoktavyaḥ" |
| 26b | | natya-shastra-ghosh | Ghosh p. 114 | "firmness, patience, heroism, charity, diplomacy and the like." |
| 26c | Vira, V | ns-gretil | NS 6.68 | "sthitidhairyavīryagarvairutsāhaparākramaprabhāvaiśca / vākyaiścākṣepakṛtairvīrarasaḥ samyagabhineyaḥ" |
| 27 | Bhayanaka | ns-gretil | ch. 6, prose on bhayānaka | "tasya pravepitakaracaraṇanayanacapalapulakamukhavaivarṇyasvarabhedādibhiranubhāvairabhinayaḥ prayoktavyaḥ" |
| 27b | (Ghosh's English omits "nayanacapala", restless eyes) | natya-shastra-ghosh | Ghosh p. 114 | "trembling of the hands and the feet, horripilation, change of colour and loss of voice." |
| 27c | Bhayanaka, V (natural fear) | ns-gretil | NS 6.70 | "gātramukhadṛṣṭibhedairūrustambhābhivīkṣaṇodvegaiḥ / sannamukhaśoṣahṛdayaspandanaromodgamaiśca bhayam" |
| 27d | | natya-shastra-ghosh | NS 6.70, Ghosh p. 115 | "looking around with uneasiness, dryness of the drooping mouth, palpitation of the heart and horripilation." |
| 27e | Bhayanaka, V (always) | ns-gretil | NS 6.72 | "karacaraṇavepathustambhagātrahṛdayaprakampena / śuṣkoṣṭhatālukaṇṭhairbhayānako nityamabhineyaḥ" |
| 28 | Bibhatsa | ns-gretil | ch. 6, prose on bībhatsa | "tasya sarvāṅgasaṃhāramukhavikūṇanollekhananiṣṭhīvanodvejanādibhiranubhāvairabhinayaḥ prayoktavyaḥ" |
| 28b | | natya-shastra-ghosh | Ghosh p. 115 (OCR damaged) | "narrowing down of the mouth, remitting, spitting, shaking the limbs [in disgust] and the like." (OCR "remitting" is presumably "vomiting") |
| 28c | Bibhatsa, V | ns-gretil | NS 6.74 | "mukhanetravikūṇanayā nāsāpracchādanāvanamitāsyaiḥ / avyaktapādapatanairbībhatsaḥ samyagabhineyaḥ" |
| 28d | | natya-shastra-ghosh | NS 6.74, Ghosh p. 115 (OCR damaged) | "bending down the head and walking imperceptibly" |
| 29 | Adbhuta | ns-gretil | ch. 6, prose on adbhuta | "tasya nayanavistārānimeṣaprekṣaṇaromāñcāśrusvedaharṣasādhuvādadānaprabandhahāhākārabāhuvadanacelāṅgulibhramaṇādibhiranubhāvairabhinayaḥ prayoktavyaḥ" |
| 29b | | natya-shastra-ghosh | Ghosh p. 116 | "wide opening of eyes, looking with fixed gaze, horripilation, tears [of joy] perspiration, joy, uttering words of approbation" |
| 29c | Adbhuta, V | ns-gretil | NS 6.76 | "sparśagrahollukasanairhāhākāraiśca sādhuvādaiśca / vepathugadgadavacanaiḥ svedādyairabhinayastasya" |
| 30 | Shanta, in the bracketed (disputed) NS passage | ns-gretil | ch. 6, bracketed passage before 6.82*1 | "tasya yamaniyamādhyātmadhyānadhāraṇopāsanasarvabhūtadayāliṅgagrahaṇādibhiranubhāvairabhinayaḥ prayoktavyaḥ" |
| 30b | Shanta's vibhavas in the same passage (note: tattvajnana is a vibhava here, not the sthayibhava) | ns-gretil | same | "sa tu tattvajñānavairāgyāśayaśuddhyādibhirvibhāvaiḥ samutpadyate" |
| 31 | Shanta, Abhinavagupta's own list of anubhavas | abhinavabharati | GOS vol. 1, ed. 2, ch. 6, p. 340 area (OCR running head "२४०"; page number uncertain) | "मोक्षशास्रचिन्तादयोऽनुभावाः" (OCR) |
| 32 | Shanta, Viśvanātha: anubhavas are horripilation and the like | sd-1936 | Sāhityadarpaṇa 3.248 | "रोमाश्चाद्याश्चानुभावास्तथा स्युव्यभिचारिणः" (OCR) |
| 32b | (same, English) | masson-patwardhan-1969 | Appendix, same passage as fact 16c | "Its anubhavas are horripilation, etc." |

## Corrections to catalog.ts

Per entry, "wrong" means contradicted by a source I read; "unsupported" means no source I read says it.

1. **sourceRef is too coarse for all nine.** The first eight say only "Natya Shastra Ch. 6". The facts sit at: name and order NS 6.15; sthayibhava NS 6.17 and the rasa prose; colour NS 6.42-43; deity NS 6.44-45. Suggested replacement for entries 1-8: "Natyashastra 6.15, 6.17, 6.42-45 (Ghosh trans., Asiatic Society)". Add the rasa's own anubhava locator once the new cues are in.
2. **Shanta sourceRef is wrong as stated.** "Abhinavabharati; Sahityadarpana Ch. 3": the Abhinavabharati gives neither the colour nor the deity of shanta (the colour verse and deity verse he comments on have none, and he reports variants only). Sahityadarpana 3.245-246 gives the colour and deity. Suggested: "Sahityadarpana 3.245-246; Natyashastra 6.82*1-5 (bracketed passage, not in all manuscripts); Abhinavabharati on NS 6 (GOS vol. 1, ed. 2, pp. 332-333)".
3. **Shanta is not a ninth rasa of the Natya Shastra proper.** The text's own totals say eight (6.15, 6.83); the shanta passage is bracketed in GRETIL and called spurious in Ghosh's note; Abhinava treats nine as a variant reading and argues for it. The site should say "added by later theorists (Abhinavagupta's Natya Shastra reading; Sahityadarpana)", not "Natya Shastra". Both readings are recorded in facts 13-15d.
4. **Shanta sthayibhava "Shama / Tattvajnana (Equanimity)": "Tattvajnana" is unsupported as a sthayibhava.** The bracketed NS passage and Sahityadarpana name shama only; tattvajnana is listed as a vibhava (determinant, fact 30b). Abhinava reports "some" who say the sthayi is nirveda arising from tattvajnana (OCR of ch. 6, p. 333: "तत्त्वज्ञानोत्थितो निर्वेद इति केचित्"), but that is a reported view, not the text. Suggest "Shama" only.
5. **Shanta deity "Sri-Narayana"**: supported by Sahityadarpana 3.246 only (facts 17-18), not by the Natya Shastra or the Abhinavabharati. Abhinava reports a reading with Buddha (fact 20). Show it as "Sri-Narayana (Sahityadarpana)".
6. **Shanta colour "Kundendu (Jasmine-Moon White)"**: supported by Sahityadarpana 3.246 (fact 17). The Abhinavabharati reading is "svaccha" (clear/white), so both say white; the Natya Shastra gives none.
7. **Sthayibhava glosses in brackets go beyond the text.** The Natya Shastra says rati (love), hasa (mirth), shoka (sorrow), krodha (anger), utsaha (energy), bhaya (terror/fear), jugupsa (disgust), vismaya (astonishment) (Ghosh p. 102). Unsupported additions:
   - Shringara "Love & Devotion": devotion (bhakti) is not in the text.
   - Hasya "Mirth & Wit": "wit" is not in the text.
   - Karuna "Compassion & Sorrow": the sthayibhava is sorrow; compassion is only the usual English for the rasa's name.
   - Raudra "Fury & Righteous Fire": "righteous" is not in the text; the text ties raudra to demons and haughty men and to battle.
   - Bhayanaka "Awe & Fear": "awe" is not in the text (awe belongs nearer to vismaya).
   - Bibhatsa "Aversion": the text word is jugupsa, "disgust" (Ghosh).
   - Vira "Heroic Resolve": text says utsaha, "energy"; the catalog gloss is fair but a paraphrase.
8. **Colour English names**: all eight Sanskrit colour words match (śyāma, sita, kapota, rakta, gaura, kṛṣṇa, nīla, pīta). Three English glosses go beyond what the translation says: Vira "Gaura (Burnished Gold)" where Ghosh has "light orange" (gaura is commonly fair or golden; the translation and the word differ, so keep the Sanskrit word and cite Ghosh); Adbhuta "Pita (Saffron Yellow)" where Ghosh has "yellow"; Shringara "Shyama (Deep Verdant)" where the word means dark or dusky green and Ghosh's English for it is not legible in the OCR (a textbook I did not count says "light green"). The RGB values are design choices, not sources.
9. **Deities**: all eight match NS 6.44-45. Notes: Vira's text is "Mahendra" (Ghosh "Indra"); Bibhatsa's "Mahakala" and Bhayanaka's "Kala" are two separate words in the verse, and Ghosh glosses them as Siva and Yama.
10. **abhinayaCue** (the unsourced cues). Compare with the sources (facts 22-32):
    - Shringara "softly widened eyes, gentle arch of brows, unhurried neck glides": brows and eyes are in the text (eyebrow movement, glances); "widened eyes" and "neck glides" are not. The text says "serenity of the eyes and the face", "sweet and smiling words", "graceful movements of the limbs".
    - Hasya "bright dancing glances, lifted cheeks, playful shoulder tilt": cheeks, eyes and lips are in the text; "shoulder tilt" is not (the text has "taking hold of the sides" and, for ridicule-laughter, shoulders shaking).
    - Karuna "downcast steady gaze, softened inner brows, quiet inward breath": none of these is in the text. The text lists tears, lamentation, dry mouth, change of colour, limp limbs, loss of breath and memory.
    - Raudra "fixed dilated eyes, knitted brows, firm jaw and grounded stance": knitted brows and red eyes are in the text; "dilated" and "grounded stance" are not; "firm jaw" is closest to biting the lips, movement of the cheeks.
    - Vira "direct level gaze, uplifted sternum, poised Shikhara hand": none is in the text. The anubhavas are firmness, patience, heroism, charity and diplomacy, and pride and energy in the verse; no hasta is named.
    - Bhayanaka "darting side glances, recessed shoulders, trembling open palms": trembling hands and restless eyes are in the text; "recessed shoulders" and "open palms" are not.
    - Bibhatsa "narrowed eyelids, averted chin, contracted nasal bridge": narrowed mouth and eyes, covering the nose, bent head are in the text; "nasal bridge" is not.
    - Adbhuta "raised brows, luminous still eyes, blooming Alapadma hands": wide-open eyes with fixed gaze, and "movement of fingers" are in the text; "raised brows" and the named hasta Alapadma are not.
    - Shanta "half-closed tranquil gaze toward the nose tip, effortless stillness": not in any source I read; the text lists yama, niyama, meditation and compassion for all beings as its anubhavas (fact 30).
    - Replace with the exact anubhava lists above, each carrying its NS locator. The ch. 6 lists give no hasta names; if a hasta is wanted, it must come from ch. 9 and a separate source.
11. **Ghosh's date**: `content/sources.json` gives 1951 for `natya-shastra-ghosh`. The preface in the scan is dated 25 Nov 1950 and the archive.org record says 1950. I could not read a title-page imprint year. Check the printed imprint.
12. **Telugu text is not checked.** No source here covers Telugu terms.

## What I could not confirm

- The base edition of the GRETIL e-text is not named in the file. Its ch. 6 numbering matches Ghosh and the GOS for the verses checked, but I did not collate any page of the Kavyamala or Gaekwad printed Sanskrit text itself beyond the Abhinavabharati volume (which prints the GOS text of 6.42-45).
- Ghosh's page numbers: taken from OCR running heads, not from looking at page images. Pages for the anubhavas (facts 22-29) are best estimates to within one page.
- Ghosh's English for śyāma (Shringara) and kapota (Karuna) in 6.42: the OCR of that sentence is garbled; I can only say the sentence mentions "ash-coloured" for one of them. I did not count it. The Sanskrit words themselves are clear.
- The shanta colour variant "svaccha" and the Buddha variant are in the Abhinavabharati, but the OCR of the Devanagari there is partly garbled. Fact 19 rests on Masson and Patwardhan's report of the line; fact 20 is read directly from the OCR and matches their Devanagari.
- Sahityadarpana 3.245-246: the two OCR editions agree on the sense but each has damaged letters (see facts 16-18). The verse numbers come from `sd-1936` only; the first verse is clear (245), the second is printed "२५६" in OCR, read as 246. I did not see the Kane (1923) or Nirnaya Sagar page images.
- Abhinava's page numbers (299, 332-333, 340): from OCR running heads of the GOS vol. 1, ed. 2; the "340" for his own anubhava list reads "२४०" in the OCR and is uncertain.
- Masson and Patwardhan: printed page numbers are not legible in the OCR, so locators are by section and anchor quote, not page.
- Whether shanta had an early deity or colour in any text I did not open (for example Bhoja, Dhananjaya, Anandavardhana's Dhvanyaloka). Not read, so not claimed.
- IGNCA, Sangeet Natak Akademi and e-PG Pathshala pages on the navarasa: I found no page I could open that gave per-rasa colour, deity or anubhava text. The INFLIBNET chapter (senani-nsastra) says the colours and deities are in a table that is an image, so only its eight/nine statement is counted.
- Any claim from the Wikipedia-derived lecture-note PDF at gyansanchay.csjmu.ac.in (Natya Shastra ch. VI notes; it gives Shanta as "deity: Vishnu. Colour: perpetual white", and gives deities for Hasya, Bibhatsa and Raudra that contradict NS 6.44-45). It has no author, copies Wikipedia wording, and its deity and colour table contradicts the primary text, so it is rejected and not counted. It is the likely origin of any "Shanta = Vishnu / perpetual white" claim you may meet elsewhere.

## Dropped

- Wikipedia (any language), Medium, Scribd, Quora, blogs, tourism sites: not used.
- Search-result summaries (including any that credit shanta to Vishnu): not used as evidence.
