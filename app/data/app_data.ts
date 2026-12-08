import { ApplicationSettings } from '@nativescript/core';
import { SyncService } from '../services/sync.service';
import { Species } from '../models/species.model';

// Default data array remains as fallback
const defaultSpecies = [
{
  id: 1,
  commonName: "Dakhan Tailed Jay",
  malayalamName: "വിറവാലന്‍",
  scientificName: "Graphium agamemnon",
  sciName: "Graphium agamemnon menides (Fruhstorfer, 1904)",
  family: "കിളിവാലന്‍ ചിത്രശലഭങ്ങള്‍ (Papilionidae)",
  description1: "കിളിവാലന്‍ ചിത്രശലഭങ്ങള്‍ കുടുംബത്തില്‍ പെട്ട ശലഭമാണ് വിറവാലന്‍. ഈ ശലഭത്തിന്റെ ചിറകിലെ പച്ചനിറമുള്ള പൊട്ടുകളാണ് ഇവയെ തിരിച്ചറിയാന്‍ പ്രധാനമായും സഹായിക്കുന്നത്. ഇവ വിശ്രമിക്കുന്ന സമയങ്ങളില്‍ ഇവയുടെ ചിറകുകള്‍ കൂടിച്ചേര്‍ന്ന് ആപ്പിള്‍ പച്ച നിറത്തിലുള്ള പൊട്ടുകള്‍ വ്യക്തമായി കാണാം.",
  description2: "ഈ ശലഭത്തിന്റെ ചിറക് വിരിവ് 85-100 മില്ലിമീറ്റര്‍ വരെയാണ്. പെണ്‍ശലഭങ്ങള്‍ മുട്ടയിടുന്നത് പ്രധാനമായും ആത്ത, അരണമരം, വഴന, അശോകം എന്നിവയുടെ ഇലകളിലാണ്. പച്ച നിറമുള്ള ലാര്‍വ്വയുടെ തലഭാഗം വീര്‍ത്തുരുണ്ടതായിരിക്കും.",
  description3: "",
  description4: "",
  description5: "",
  wingspan: "85-100 mm", 
  hostPlants: [ 
    { name: "Monoon longifolium", wikiLink: "https://en.wikipedia.org/wiki/Monoon_longifolium" },
    { name: "Huberantha cerasoides", wikiLink: "https://en.wikipedia.org/wiki/Huberantha_cerasoides" },
    { name: "Annona squamosa", wikiLink: "https://en.wikipedia.org/wiki/Annona_squamosa" },
    { name: "Cinnamomum spp", wikiLink: "https://en.wikipedia.org/wiki/Cinnamomum" }
	],
  mainPhoto: "~/images/Graphium_agamemnon1.jpg",
  photos: [
   { url: "~/images/Graphium_agamemnon1.jpg", credit: "© ബ്രിജേഷ് പൂക്കോട്ടൂര്‍", sourceUrl: "" },
   { url: "~/images/Graphium_agamemnon2.jpg", credit: "© Peellden, Wikimedia Commons", sourceUrl: "https://en.wikipedia.org/wiki/File:Graphium_agamemnon_20131222.jpg" }, 
  { url: "~/images/Graphium_agamemnon3.jpg", credit: "© ബ്രിജേഷ് പൂക്കോട്ടൂര്‍", sourceUrl: "" },
  { url: "~/images/Graphium_agamemnon4.jpg", credit: "ജീവിതചക്രം © ബ്രിജേഷ് പൂക്കോട്ടൂര്‍", sourceUrl: "" } 
  ],
  speciesLink: "https://www.ifoundbutterflies.org/graphium-agamemnon",
  wikipediaLink: "https://en.wikipedia.org/wiki/Graphium_agamemnon"
},
{
  id: 2,
  commonName: "Sahyadri Five-bar Swordtail",
  malayalamName: "വരയന്‍ വാള്‍വാലന്‍",
  scientificName: "Graphium antiphates",
  sciName: "Graphium antiphates naira (Moore, 1903)",
  family: "കിളിവാലന്‍ ചിത്രശലഭങ്ങള്‍ (Papilionidae)",
  description1: "മദ്ധ്യ-തെക്കൻ പശ്ചിമഘട്ടത്തിലെ നനവാർന്ന നിത്യരഹിത വനങ്ങളിൽ കാണപ്പെടുന്ന അതിസുന്ദരൻ ശലഭമാണിത്. ഡിസംബർ മുതൽ മാർച്ച് വരെയുളള കാലത്താണ് കൂടുതലായി കാണപ്പെടുന്നത്. ചിറകുകൾ മടക്കിയാൽ പച്ചകലർന്ന മഞ്ഞനിറത്തിലുളള അഞ്ച് വരകളും മദ്ധ്യഭാഗത്ത് 'V' ആകൃതിയിലുളള വലിയ അടയാളവുമുണ്ട്. ",
  description2: "കൂടാതെ ചിറകുകളിൽ കറുത്ത പൊട്ടുകളും മധ്യഭാഗത്തുളള കറുത്ത പ്രതലത്തിൽ ഓറഞ്ച് വർണ്ണവുമുണ്ട്. പിൻചിറകിലെ വാൾപോലെ നീണ്ടവാൽ ഈ ശലഭത്തെ മറ്റുളളവയിൽനിന്ന് വ്യത്യസ്തമാക്കുന്നു.",
  description3: " നനവാർന്ന മണ്ണിൽ ലവണമൂറ്റിക്കുടിക്കാൻ മറ്റു ശലഭങ്ങളോടൊപ്പം എത്താറുണ്ട്. ദേശാടകരായ കോമൺ ആൽബട്രോസ് ശലഭങ്ങളുടെ കൂടെ ഇവയെയും നിരീക്ഷിച്ചിട്ടുണ്ട്. ഫെബ്രുവരി മുതൽ മെയ് വരെയുളള മാസങ്ങളിൽ ഇലപൊഴിയും കാടുകളിലാണ് ഇവയെ കാണാറുള്ളത്. പുഴയോരത്തോ നനവാർന്ന പ്രതലങ്ങളിലോ ചെറുകൂട്ടങ്ങളായി മഡ് പഡ്‍ലിങ്ങിൽ ഏർപ്പെടാറുണ്ട്.",
  description4: "",
  description5: "",
  wingspan: "70-80 mm", 
  hostPlants: [ 
{ name: "Desmos chinensis", wikiLink: "https://en.wikipedia.org/" },
{ name: "Miliusa spp.", wikiLink: "https://en.wikipedia.org/" },
{ name: "Uvaria concava", wikiLink: "https://en.wikipedia.org/" },
{ name: "Magnolia doltsopa", wikiLink: "https://en.wikipedia.org/" }
  ],
  mainPhoto: "~/images/Graphium_antiphates1.jpg",
  photos: [
  { url: "~/images/Graphium_antiphates1.jpg", credit: "© ബ്രിജേഷ് പൂക്കോട്ടൂര്‍", sourceUrl: "" }, 
  { url: "~/images/Graphium_antiphates2.jpg", credit: "© Yi-Kai Tea, Wikimedia Commons", sourceUrl: "https://commons.wikimedia.org/wiki/File:Graphium_antiphates_250952784_(cropped).jpg" } 
  ],
  speciesLink: "https://www.ifoundbutterflies.org/graphium-antiphates",
  wikipediaLink: "https://en.wikipedia.org/wiki/Graphium_antiphates"
},
{
  id: 3,
  commonName: "Dakhan Common Jay",
  malayalamName: "നാട്ടുകുടുക്ക",
  scientificName: "Graphium doson",
  sciName: "Graphium doson eleius (Fruhstorfer, 1907)",
  family: "കിളിവാലന്‍ ചിത്രശലഭങ്ങള്‍ (Papilionidae)",
  description1: "നീലവിറവാലന്‍ എന്നും വിളിക്കാറുണ്ട്. വിറളി പിടിച്ച് പറക്കുന്ന സ്വഭാവമാണ് ഇവയ്ക്ക്. ചിറകില്‍ വെള്ളയും നീലയും നിറത്തിലുള്ള പൊട്ടുകള്‍ കാണാം. ആത്ത, അരണമരം, അശോകം, വഴന, കാരപ്പൂമരം എന്നിവയുടെ ഇലകളിലാണ് സാധാരണ മുട്ടയിടാറുള്ളത്.",
  description2: "",
  description3: "",
  description4: "",
  description5: "",
  wingspan: "50-70 mm", 
  hostPlants: [ 
{ name: "Annona glabra", wikiLink: "https://en.wikipedia.org/" },
{ name: "Annona muricata", wikiLink: "https://en.wikipedia.org/" },
{ name: "Miliusa tomentosa", wikiLink: "https://en.wikipedia.org/" },
{ name: "Monoon longifolium", wikiLink: "https://en.wikipedia.org/" },
{ name: "Polyalthia spp.", wikiLink: "https://en.wikipedia.org/" },
{ name: "Hunteria zeylanica", wikiLink: "https://en.wikipedia.org/" },
{ name: "Trachelospermum asiaticum", wikiLink: "https://en.wikipedia.org/" },
{ name: "Cinnamomum spp.", wikiLink: "https://en.wikipedia.org/" },
{ name: "Cinnamomum macrocarpum", wikiLink: "https://en.wikipedia.org/" },
{ name: "Cinnamomum malabathrum", wikiLink: "https://en.wikipedia.org/" },
{ name: "Magnolia champaca", wikiLink: "https://en.wikipedia.org/" },
{ name: "Magnolia grandiflora", wikiLink: "https://en.wikipedia.org/" },
{ name: "Magnolia liliifera", wikiLink: "https://en.wikipedia.org/" },
{ name: "Magnolia oblonga", wikiLink: "https://en.wikipedia.org/" }
  ],
  mainPhoto: "~/images/Graphium_doson1.jpg",
  photos: [
  { url: "~/images/Graphium_doson1.jpg", credit: "© SVKMBFLY, Wikimedia Commons", sourceUrl: "https://commons.wikimedia.org/wiki/File:Close_wing_puddling_of_Graphium_doson_(C._%26_R._Felder,_1864)_-_Common_Jay_WLB_MG_4417.jpg" }, 
  { url: "~/images/Graphium_doson2.jpg", credit: "© ബ്രിജേഷ് പൂക്കോട്ടൂര്‍", sourceUrl: "" } 
  ],
  speciesLink: "https://www.ifoundbutterflies.org/graphium-doson",
  wikipediaLink: "https://en.wikipedia.org/wiki/Graphium_doson"
  },
{
  id: 4,
  commonName: "Indian Spot Swordtail",
  malayalamName: "ചുട്ടിവാള്‍വാലന്‍",
  scientificName: "Graphium nomius",
  sciName: "Graphium nomius nomius (Esper, 1799)",
  family: "കിളിവാലന്‍ ചിത്രശലഭങ്ങള്‍ (Papilionidae)",
  description1: "അതിവേഗത്തില്‍ പറക്കുന്ന ദേശാടനസ്വഭാവമുള്ള ഒരു പൂമ്പാറ്റയാണ് ചുട്ടിവാള്‍വാലന്‍. നേര്‍രേഖയിലൂടെ പറക്കുന്ന ഈ ശലഭത്തെ തണ്ണീര്‍ത്തടങ്ങളുടെ തീരങ്ങളില്‍ സാധാരണയായി കാണാം. വേനല്‍ കാലങ്ങളില്‍ നനഞ്ഞ മണ്ണിലിരുന്ന് ലവണമുണ്ണൂന്ന ശീലമുണ്ട്. ഇലപൊഴിയും കാടുകളും സമതലങ്ങളും ഇവയുടെ ആവാസകേന്ദ്രമാണ്.",
  description2: "",
  description3: "",
  description4: "",
  description5: "",
  wingspan: "68–95 mm", 
  hostPlants: [ 
    { name: "Huberantha cerasoides", wikiLink: "https://en.wikipedia.org/" }, 
    { name: "Miliusa tomentosa", wikiLink: "https://en.wikipedia.org/" },
    { name: "Miliusa velutina", wikiLink: "https://en.wikipedia.org/" },
    { name: "Monoon longifolium", wikiLink: "https://en.wikipedia.org/" } 
	],
  mainPhoto: "~/images/Graphium_nomius1.jpg",
  photos: [
  { url: "~/images/Graphium_nomius1.jpg", credit: "© ബ്രിജേഷ് പൂക്കോട്ടൂര്‍", sourceUrl: "" }, 
  { url: "~/images/Graphium_nomius2.jpg", credit: "© Sandipoutsider, Wikimedia Commons", sourceUrl: "https://commons.wikimedia.org/wiki/File:Open_wing_Basking_posture_of_Graphium_nomius_(Esper,_1799)_-_Spot_Swordtail_WLB_2.jpg" } 
  ],
  speciesLink: "https://www.ifoundbutterflies.org/graphium-nomius",
  wikipediaLink: "https://en.wikipedia.org/wiki/Graphium_nomius"
},
{
  id: 5,
  commonName: "Narrow-banded Bluebottle",
  malayalamName: "നീലക്കുടുക്ക",
  scientificName: "Graphium teredon",
  sciName: "Graphium teredon (C. & R. Felder, 1865)",
  family: "കിളിവാലന്‍ ചിത്രശലഭങ്ങള്‍ (Papilionidae)",
  description1: "ദക്ഷിണ ഏഷ്യയിലും ഓസ്ട്രേലിയലിലും കാണപ്പെടുന്ന ഒരു പൂമ്പാറ്റയാണ് നീലക്കുടുക്ക. അരണമരങ്ങള്‍ ധാരാളമുള്ള സ്ഥലങ്ങളില്‍ നീലക്കുടുക്ക ശലഭത്തെ കാണപ്പെടുന്നു. വളരെ വേഗത്തില്‍ പറക്കുന്ന പൂമ്പാറ്റയാണ് ഇത്.",
  description2: "ചിറകിനു നടുവില്‍ക്കൂടി പച്ചകലര്‍ന്ന നീലനിറത്തിലുള്ള വീതി കൂടിയ പട്ടയുണ്ട്. ഈ പട്ട സൂര്യപ്രകാശത്തില്‍ തിളങ്ങുകയും നിറം മാറുന്നത് പോലെ തോന്നുകയും ചെയ്യുന്നു. ചിറകില്‍ ഇടയ്ക്കിടെ നീലയും ചുവപ്പും പൊട്ടുകള്‍ കാണപ്പെടുന്നു. ",
  description3: "നാട്ടരുവികളുടെയും പുഴകളുടെയും തീരങ്ങളില്‍ ഈ പൂമ്പാറ്റകള്‍ മഡ്പഡ്ലിങ്ങില്‍ ഏര്‍പ്പെടാറുണ്ട്. കാനക്കൈതയുടെ ഇലകള്‍ ലാര്‍വകള്‍ ഭക്ഷിക്കാറുണ്ട്.",
  description4: "",
  description5: "",
  wingspan: "55-75 mm", 
  hostPlants: [ 
{ name: "Miliusa tomentosa", wikiLink: "https://en.wikipedia.org/" },
{ name: "Alseodaphne spp.", wikiLink: "https://en.wikipedia.org/" },
{ name: "Alseodaphne owdenii", wikiLink: "https://en.wikipedia.org/" },
{ name: "Alseodaphne semecarpifolia", wikiLink: "https://en.wikipedia.org/" },
{ name: "Camphora officinalis", wikiLink: "https://en.wikipedia.org/" },
{ name: "Cinnamomum spp.", wikiLink: "https://en.wikipedia.org/" },
{ name: "Cinnamomum camphora", wikiLink: "https://en.wikipedia.org/" },
{ name: "Cinnamomum macrocarpum", wikiLink: "https://en.wikipedia.org/" },
{ name: "Cinnamomum malabathrum", wikiLink: "https://en.wikipedia.org/" },
{ name: "Cinnamomum micranthum", wikiLink: "https://en.wikipedia.org/" },
{ name: "Cinnamomum tamala", wikiLink: "https://en.wikipedia.org/" },
{ name: "Cinnamomum verum", wikiLink: "https://en.wikipedia.org/" },
{ name: "Litsea glutinosa", wikiLink: "https://en.wikipedia.org/" },
{ name: "Machilus glaucescens", wikiLink: "https://en.wikipedia.org/" },
{ name: "Machilus odoratissimus", wikiLink: "https://en.wikipedia.org/" },
{ name: "Magnolia doltsopa", wikiLink: "https://en.wikipedia.org/" },
{ name: "Geijera salicifolia", wikiLink: "https://en.wikipedia.org/" }
  ],
  mainPhoto: "~/images/Graphium_teredon1.jpg",
  photos: [
  { url: "~/images/Graphium_teredon1.jpg", credit: "© ബ്രിജേഷ് പൂക്കോട്ടൂര്‍", sourceUrl: "" }, 
  { url: "~/images/Graphium_teredon2.jpg", credit: "© Vinayaraj, Wikimedia Commons", sourceUrl: "https://en.wikipedia.org/wiki/File:Graphium_teredon_Felder_%26_Felder,_1864_%E2%80%93_Narrow-banded_Bluebottle_at_Virajpet_(5).jpg" } 
  ],
  speciesLink: "https://www.ifoundbutterflies.org/graphium-teredon",
  wikipediaLink: "https://en.wikipedia.org/wiki/Graphium_teredon"
}

 ];
 
export const UNKNOWN_SPECIES_ID = -1;

export const unknownSpecies: Species = {
  id: UNKNOWN_SPECIES_ID,
  commonName: 'Unknown-Species not confirmed',
  malayalamName: '',
  scientificName: '',
  family: '',
  sciName: '',
  description1: '',
  description2: '',
  description3: '',
  description4: '',
  description5: '',
  mainPhoto: '',
  photos: [],
  speciesLink: '',
  wikipediaLink: ''
};

export const speciesList = (() => {
  const syncService = SyncService.getInstance();
  const localData = syncService.getLocalData();
  return [...(localData || defaultSpecies), unknownSpecies];
})();