# PuheLasku – Äänestä laskuksi ja tekoälypohjainen työmääräarvio
Building AI -kurssin lopputyö

**Sovellus ja suljettu testi:** [puhelasku.fi](https://puhelasku.fi)  
**Automaattiset testit (GitHub):** [puhelasku-playwright-tests](https://github.com)  
**In English:** [README.md](README.md)

## Yhteenveto
PuheLasku on puheohjattu laskutus- ja tarjoussovellus, joka on kehitetty erityisesti liikkuville yrittäjille ja urakoitsijoille. Sen sijaan, että laskuja naputeltaisiin tietokoneella myöhään illalla, käyttäjä sanelee työn tiedot puhelimeensa suoraan työmaalla. Tekoäly jäsentää puheesta valmiit tarjous- tai laskurivit, arvioi tarvittaessa työtunnit ja materiaalit kohteen vaativuuden mukaan ja luo asiakkaalle jaettavan hyväksyntälinkin.

## Tausta
Monet pienyrittäjät ja urakoitsijat käyttävät tuntikausia hallintoon ja laskutukseen fyysisesti raskaiden työpäivien jälkeen. Toinen yleinen ongelma urakoinnissa on monimutkaisten töiden alihinnoittelu, kun työtunteja ja tarvikemääriä joudutaan arvioimaan kiireessä. Rakensin PuheLaskun ratkaisemaan molemmat ongelmat: karsimaan iltojen paperityöt ja auttamaan yrittäjiä hinnoittelemaan keikat tarkasti jo ennen työmaalta lähtöä.

## Miten sovellusta käytetään?
Yrittäjä avaa sovelluksen kohteessa ja sanelee lyhyen ääniviestin työstä – esimerkiksi asennustunnit, tuntiveloituksen, tarvikkeet ja ALV-kannan. Sovellus muuttaa puheen tekstiksi ja kokoaa siitä valmiin, helposti tarkistettavan luonnoksen.

Jos isomman urakan hinnoitteluun tarvitaan tukea, käyttäjä voi kuvailla työn omin sanoin ja antaa tekoälyn pilkkoa sen selkeiksi työvaiheiksi (purku, asennus, viimeistely) sekä säätää hintaa vaativuuskertoimella (-10 % ... +40 %). Kun tarjous on valmis, se jaetaan asiakkaalle linkkinä. Kun asiakas hyväksyy tarjouksen omalla nimellään, se muuttuu yhdellä painalluksella Finvoice 3.0 -verkkolaskuksi tai verkkomaksulaskuksi.

## Tietolähteet ja tekoälymenetelmät
Sovellus käsittelee käyttäjien reaaliaikaisia saneluja, hakee viralliset yritystiedot suoraan YTJ-yritysrekisteristä ja soveltaa Suomen arvonlisäverokantoja (25,5 %, 13,5 %, 10 % ja 0 %).

Teknisesti suomenkielinen puheentunnistus (ASR) muuttaa äänen tekstiksi, minkä jälkeen laaja kielimalli (LLM) poimii tekstistä rakenteisen JSON-datan laskurivejä ja työvaihearvioita varten. Jotta verkkosivusto ja käyttöliittymäpolut pysyvät luotettavina päivitysten yhteydessä, olen lisäksi rakentanut automatisoidun Playwright E2E -testikokonaisuuden, joka ajetaan GitHub Actionsissa.

## Haasteet
Rakennustyömaat ja verstaat ovat meluisia ympäristöjä, mikä voi heikentää puheentunnistuksen tarkkuutta. Siksi sovellus näyttää aina selkeän ja muokattavan luonnoksen, josta käyttäjä voi tarkistaa luvut ennen lähettämistä.

Lisäksi tekoälyn tuottamat työtunti- ja materiaalihyötyarviot ovat suuntaa antavia apuvälineitä – lopullinen vastuu hinnoittelusta säilyy aina yrittäjällä itsellään. Tiukat tietosuoja- ja GDPR-vaatimukset edellyttävät myös, että äänitallenteet poistetaan heti käsittelyn jälkeen eikä niitä koskaan tallenneta tai käytetä mallien kouluttamiseen.

## Mitä seuraavaksi?
Seuraavaksi tavoitteena on opettaa työmääräarviota hyödyntämään kunkin yrittäjän omia aiempia tarjouksia ja toteutuneita työtunteja, jotta aika-arviot mukautuvat yrittäjän omaan työtahtiin. Lisäksi suunnitelmissa on laajentaa suoria kirjanpitointegraatioita sekä tuoda sovellukseen ennakoiva kassavirtaseuranta pienyrityksille.

## Kiitokset
Kehitetty osana PuheLasku-palvelua ja palautettu lopputyönä Helsingin yliopiston ja Reaktorin **Building AI** -kurssille.
