import { Observable, Frame, Dialogs, ObservableArray } from '@nativescript/core';
import { TransectService } from '../../services/transect.service';
import { ClipboardService } from '../../services/clipboard.service';
import { LocationService } from '../../services/location.service';
import { speciesList, UNKNOWN_SPECIES_ID } from '../../data/app_data';
import { Transect, TransectEntry } from '../../models/transect.model';

export class TransectViewModel extends Observable {
  private transectService: TransectService;
  private clipboardService: ClipboardService;
  private _transectEntries: ObservableArray<any> = new ObservableArray();
  private _searchQuery = '';
  private _searchResults = [];
  private _showSearchResults = false;
  private _selectedSpecies = null;
  private _activeTransectDate = "No Transect Selected";
  private _activeTransectDuration = "";
  private _selectedTab: string = 'species';
  private _isRecordingLocation = false;
  private _locationEntries: ObservableArray<any> = new ObservableArray();
  private _hasActiveTransect = false;
  private locationService: LocationService;

  constructor() {
    super();
    this.transectService = TransectService.getInstance();
    this.clipboardService = ClipboardService.getInstance();
    this.locationService = LocationService.getInstance();
    this.loadActiveTransect();
  }

  get transectEntries() {
    return this._transectEntries;
  }

  get searchQuery() {
    return this._searchQuery;
  }

  get searchResults() {
    return this._searchResults;
  }

  get showSearchResults() {
    return this._showSearchResults;
  }

  get activeTransectDate() {
    return this._activeTransectDate;
  }

  get activeTransectDuration() {
    return this._activeTransectDuration;
  }

  get hasSearchResults() {
    return this._searchResults.length > 0;
  }

  get selectedTab() {
    return this._selectedTab;
  }

  get isRecordingLocation() {
    return this._isRecordingLocation;
  }

  get locationEntries() {
    return this._locationEntries;
  }

  get hasActiveTransect() {
    return this._hasActiveTransect;
  }

  get isSpeciesTab() {
    return this._selectedTab === 'species';
  }

  get isLocationsTab() {
    return this._selectedTab === 'locations';
  }

  set searchQuery(value: string) {
    if (this._searchQuery !== value) {
      this._searchQuery = value;
      this.notifyPropertyChange('searchQuery', value);
      this.updateSearchResults();
    }
  }

  private formatTime(date: Date): string {
    const hours = date.getHours();
    const minutes = date.getMinutes();
    const ampm = hours >= 12 ? 'PM' : 'AM';
    const formattedHours = hours % 12 || 12;
    const formattedMinutes = minutes < 10 ? `0${minutes}` : minutes;
    return `${formattedHours}:${formattedMinutes} ${ampm}`;
  }

  private updateSearchResults() {
    if (!this._searchQuery.trim()) {
      this._searchResults = [];
      this._showSearchResults = false;
    } else {
      const lowerQuery = this._searchQuery.toLowerCase();
      this._searchResults = speciesList.filter(s => 
        s.scientificName.toLowerCase().includes(lowerQuery) ||
        s.commonName.toLowerCase().includes(lowerQuery) ||
        s.malayalamName.toLowerCase().includes(lowerQuery)
      );
      this._showSearchResults = true;
    }
    this.notifyPropertyChange('searchResults', this._searchResults);
    this.notifyPropertyChange('showSearchResults', this._showSearchResults);
    this.notifyPropertyChange('hasSearchResults', this.hasSearchResults);
  }

  private loadActiveTransect() {
    const activeTransect = this.transectService.getActiveTransect();
    this._hasActiveTransect = !!activeTransect;
    this.notifyPropertyChange('hasActiveTransect', this._hasActiveTransect);

    if (activeTransect) {
      this._activeTransectDate = activeTransect.date;
      this._activeTransectDuration = activeTransect.duration;
      this.notifyPropertyChange('activeTransectDate', this._activeTransectDate);
      this.notifyPropertyChange('activeTransectDuration', this._activeTransectDuration);
      this.loadTransectEntries(activeTransect);
      this.loadLocationEntries(activeTransect);
    } else {
      this._transectEntries = new ObservableArray();
      this.notifyPropertyChange('transectEntries', this._transectEntries);
      this._locationEntries.splice(0, this._locationEntries.length);
      this.notifyPropertyChange('locationEntries', this._locationEntries);
    }
  }

  private loadLocationEntries(transect: Transect) {
    const locations = transect.locations || [];
    const items = locations.map((loc, index) => ({
      id: loc.id,
      serialNumber: index + 1,
      timestamp: loc.timestamp,
      coordinates: loc.coordinates,
      label: loc.label || '',
      comment: loc.comment || ''
    }));
    this._locationEntries.splice(0, this._locationEntries.length, ...items);
    this.notifyPropertyChange('locationEntries', this._locationEntries);
  }

  private formatSpeciesName(species: any): string {
    return [species.commonName, species.scientificName, species.malayalamName]
      .filter(part => !!part)
      .join(' - ');
  }

  private loadTransectEntries(transect: Transect) {
    const items = transect.entries.map((entry, index) => {
      const species = speciesList.find(s => s.id === entry.speciesId);
      return {
        id: entry.id,
        serialNumber: index + 1,
        time: entry.time,
        speciesName: species ? this.formatSpeciesName(species) : 'Unknown Species',
        malayalamName: species ? species.malayalamName : '',
        count: entry.count,
        comment: entry.comment || ''
      };
    });
    this._transectEntries.splice(0, this._transectEntries.length, ...items);
  }

  onSearch() {
    this.updateSearchResults();
  }

  onClear() {
    this.searchQuery = '';
    this._showSearchResults = false;
    this.notifyPropertyChange('showSearchResults', this._showSearchResults);
  }

  onSpeciesSelect(args) {
    const selectedSpecies = this._searchResults[args.index];
    this.addSpeciesWithCount(selectedSpecies);
    this._showSearchResults = false;
    this.notifyPropertyChange('showSearchResults', this._showSearchResults);
  }

  onSpeciesSelectFromRepeater(args) {
    const selectedSpecies = args.object.bindingContext;
    if (selectedSpecies) {
      this.addSpeciesWithCount(selectedSpecies);
      this._showSearchResults = false;
      this.notifyPropertyChange('showSearchResults', this._showSearchResults);
    }
  }

  private addSpeciesWithCount(species) {
    const activeTransect = this.transectService.getActiveTransect();
    if (!activeTransect) {
      Dialogs.alert({
        title: "No Active Transect",
        message: "Please create or select a transect first.",
        okButtonText: "OK"
      });
      return;
    }

    const timeStr = this.formatTime(new Date());
    const isUnknown = species.id === UNKNOWN_SPECIES_ID;

    const saveEntry = (comment: string) => {
      Dialogs.prompt({
        title: "Add Species",
        message: `Enter count for ${this.formatSpeciesName(species)}:`,
        okButtonText: "Add",
        cancelButtonText: "Cancel",
        defaultText: "1",
        inputType: "number"
      }).then(result => {
        if (result.result) {
          const count = parseInt(result.text, 10);
          if (isNaN(count) || count < 1) {
            Dialogs.alert({
              title: "Invalid Count",
              message: "Please enter a valid number greater than 0.",
              okButtonText: "OK"
            });
            return;
          }

          this.transectService.addEntry(activeTransect.id, {
            time: timeStr,
            speciesId: species.id,
            count: count,
            comment: comment
          });

          this._searchQuery = '';
          this.notifyPropertyChange('searchQuery', this._searchQuery);
          this._searchResults = [];
          this._showSearchResults = false;
          this.notifyPropertyChange('searchResults', this._searchResults);
          this.notifyPropertyChange('showSearchResults', this._showSearchResults);
          this.notifyPropertyChange('hasSearchResults', false);
          this.loadActiveTransect();
        }
      });
    };

    if (isUnknown) {
      Dialogs.prompt({
        title: "Add Comment",
        message: "Add a comment for this unconfirmed species:",
        okButtonText: "Next",
        cancelButtonText: "Cancel",
        defaultText: "",
        inputType: "text"
      }).then(commentResult => {
        if (commentResult.result) {
          saveEntry((commentResult.text || '').trim());
        }
      });
    } else {
      saveEntry('');
    }
  }

  showSpeciesSelector() {
    if (this._searchResults.length === 1) {
      this.addSpeciesWithCount(this._searchResults[0]);
    } else if (this._searchResults.length > 1) {
      const actions = this._searchResults.map(s => `${s.commonName} - ${s.scientificName} - ${s.malayalamName}`);

      Dialogs.action({
        title: "Select Species",
        message: "Choose a species to add:",
        cancelButtonText: "Cancel",
        actions: actions
      }).then(result => {
        if (result !== "Cancel") {
          const selectedIndex = actions.indexOf(result);
          if (selectedIndex >= 0) {
            this.addSpeciesWithCount(this._searchResults[selectedIndex]);
          }
        }
      });
    }
  }

  removeItemByNumber() {
    const activeTransect = this.transectService.getActiveTransect();
    if (!activeTransect || this._transectEntries.length === 0) {
      Dialogs.alert({
        title: "No Entries",
        message: "There are no entries to remove.",
        okButtonText: "OK"
      });
      return;
    }

    Dialogs.prompt({
      title: "Remove Item",
      message: `Enter the Sl. No. of the item to remove (1-${this._transectEntries.length}):`,
      okButtonText: "Remove",
      cancelButtonText: "Cancel",
      defaultText: "",
      inputType: "number"
    }).then(result => {
      if (result.result) {
        const slNumber = parseInt(result.text, 10);
        
        if (isNaN(slNumber) || slNumber < 1 || slNumber > this._transectEntries.length) {
          Dialogs.alert({
            title: "Invalid Number",
            message: `Please enter a valid number between 1 and ${this._transectEntries.length}.`,
            okButtonText: "OK"
          });
          return;
        }
        
        const entryToRemove = this._transectEntries.getItem(slNumber - 1);
        
        Dialogs.confirm({
          title: "Confirm Removal",
          message: `Are you sure you want to remove item #${slNumber}: ${entryToRemove.speciesName}?`,
          okButtonText: "Yes",
          cancelButtonText: "No"
        }).then(confirmResult => {
          if (confirmResult) {
            this.transectService.removeEntry(activeTransect.id, entryToRemove.id);
            this.loadActiveTransect();
          }
        });
      }
    });
  }

  createNewTransect() {
    const now = new Date();
    const dateStr = now.toISOString().split('T')[0];

    Dialogs.prompt({
      title: "New Transect",
      message: "Enter date (YYYY-MM-DD):",
      okButtonText: "Next",
      cancelButtonText: "Cancel",
      defaultText: dateStr
    }).then(dateResult => {
      if (dateResult.result) {
        Dialogs.action({
          title: "Select Duration",
          message: "Choose survey duration:",
          cancelButtonText: "Cancel",
          actions: ["1 hour", "2 hours", "3 hours"]
        }).then(durationResult => {
          if (durationResult !== "Cancel") {
            const id = this.transectService.createTransect({
              date: dateResult.text.trim(),
              duration: durationResult
            });
            this.transectService.setActiveTransect(id);
            this.loadActiveTransect();
          }
        });
      }
    });
  }

  editTransectDetails() {
    const activeTransect = this.transectService.getActiveTransect();
    if (!activeTransect) return;

    Dialogs.prompt({
      title: "Edit Transect",
      message: "Enter date (YYYY-MM-DD):",
      okButtonText: "Next",
      cancelButtonText: "Cancel",
      defaultText: activeTransect.date
    }).then(dateResult => {
      if (dateResult.result) {
        Dialogs.action({
          title: "Select Duration",
          message: "Choose survey duration:",
          cancelButtonText: "Cancel",
          actions: ["1 hour", "2 hours", "3 hours"]
        }).then(durationResult => {
          if (durationResult !== "Cancel") {
            this.transectService.updateTransect(activeTransect.id, {
              date: dateResult.text.trim(),
              duration: durationResult
            });
            this.loadActiveTransect();
          }
        });
      }
    });
  }

  showTransectPicker() {
    const transects = this.transectService.getTransects();
    if (transects.length === 0) {
      Dialogs.alert({
        title: "No Transects",
        message: "No transects available. Create a new transect first.",
        okButtonText: "OK"
      });
      return;
    }

    const options = {
      title: "Select Transect",
      message: "Choose a transect to view:",
      cancelButtonText: "Cancel",
      actions: transects.map(t => `${t.date} (${t.duration})`)
    };

    Dialogs.action(options).then(result => {
      if (result !== "Cancel") {
        const selectedTransect = transects[options.actions.indexOf(result)];
        this.transectService.setActiveTransect(selectedTransect.id);
        this.loadActiveTransect();
      }
    });
  }

  deleteTransect() {
    const activeTransect = this.transectService.getActiveTransect();
    if (!activeTransect) {
      Dialogs.alert({
        title: "No Transect",
        message: "No transect is currently selected.",
        okButtonText: "OK"
      });
      return;
    }

    Dialogs.confirm({
      title: "Delete Transect",
      message: `Are you sure you want to delete the transect from ${activeTransect.date}? This action cannot be undone.`,
      okButtonText: "Delete",
      cancelButtonText: "Cancel"
    }).then(result => {
      if (result) {
        this.transectService.deleteTransect(activeTransect.id);
        this.loadActiveTransect();
      }
    });
  }

  exportTransect() {
    const activeTransect = this.transectService.getActiveTransect();
    if (!activeTransect || this._transectEntries.length === 0) {
      Dialogs.alert({
        title: "Empty Transect",
        message: "This transect is empty. Add some entries first!",
        okButtonText: "OK"
      });
      return;
    }

    const formattedEntries = this._transectEntries.slice()
      .map(entry => `${entry.serialNumber}. ${entry.time} - ${entry.speciesName} (Count: ${entry.count})${entry.comment ? ` (Comment: ${entry.comment})` : ''}`)
      .join('\n');

    const locationEntries = this._locationEntries.slice()
      .map(loc => {
        let line = `${loc.serialNumber}. ${loc.timestamp} - ${loc.coordinates}`;
        if (loc.label) line += ` - ${loc.label}`;
        if (loc.comment) line += ` (Comment: ${loc.comment})`;
        return line;
      })
      .join('\n');
    const locationSection = locationEntries
      ? `\nLocation Data:\n------------------------------\n${locationEntries}\n`
      : '';

    const transectText = `Butterfly Transect Record:\n------------------------------\nDate: ${activeTransect.date}\nDuration: ${activeTransect.duration}\n\nEntries:\n------------------------------\n${formattedEntries}\n${locationSection}----------------------\nGenerated from *Butterflies of Keralam App* by Brijesh Pookkottur.\nhttps://play.google.com/store/apps/details?id=com.thinkdigit.butterflies.kerala\n`;

    if (this.clipboardService.copyToClipboard(transectText)) {
      Dialogs.alert({
        title: "Success",
        message: "Transect record has been copied to clipboard!\n\ \n\ട്രാൻസെക്റ്റ് വിവരങ്ങള്‍ കോപ്പി ചെയ്തു. ഇനി എവിടേയും പേസ്റ്റ് ചെയ്യാം.",
        okButtonText: "OK"
      });
    } else {
      Dialogs.alert({
        title: "Error",
        message: "Failed to copy transect record to clipboard. Please try again.",
        okButtonText: "OK"
      });
    }
  }

  goBack() {
    Frame.topmost().goBack();
  }

  selectSpeciesTab() {
    this._selectedTab = 'species';
    this.notifyPropertyChange('selectedTab', this._selectedTab);
    this.notifyPropertyChange('isSpeciesTab', this.isSpeciesTab);
    this.notifyPropertyChange('isLocationsTab', this.isLocationsTab);
  }

  selectLocationsTab() {
    this._selectedTab = 'locations';
    this.notifyPropertyChange('selectedTab', this._selectedTab);
    this.notifyPropertyChange('isSpeciesTab', this.isSpeciesTab);
    this.notifyPropertyChange('isLocationsTab', this.isLocationsTab);
  }

  async recordLocation() {
    const activeTransect = this.transectService.getActiveTransect();
    if (!activeTransect) {
      Dialogs.alert({
        title: "No Active Transect",
        message: "Please create or select a transect first.",
        okButtonText: "OK"
      });
      return;
    }

    if (this._isRecordingLocation) return;

    const locationType = await Dialogs.action({
      title: "Location Type",
      message: "What is this location?",
      cancelButtonText: "Cancel",
      actions: [
        "Transect Start",
        "Transect End",
        "Stream",
        "River",
        "Waterfall",
        "Landslide",
        "Hill Area",
        "View Point",
        "Building",
        "Paddy field"
      ]
    });
    if (locationType === "Cancel") return;

    const commentResult = await Dialogs.prompt({
      title: "Add Comment",
      message: `Optional comment for "${locationType}":`,
      okButtonText: "Save",
      cancelButtonText: "Cancel",
      defaultText: "",
      inputType: "text"
    });
    if (!commentResult.result) return;
    const comment = (commentResult.text || '').trim();

    this._isRecordingLocation = true;
    this.notifyPropertyChange('isRecordingLocation', this._isRecordingLocation);

    try {
      const result = await this.locationService.getCurrentLocation();
      this.transectService.addLocation(activeTransect.id, {
        timestamp: result.timestamp,
        coordinates: result.coordinates,
        label: locationType,
        comment: comment
      });
      this.loadActiveTransect();
    } catch (error) {
      const msg = error instanceof Error ? error.message : 'Failed to get location.';
      Dialogs.alert({
        title: "Location Error",
        message: msg,
        okButtonText: "OK"
      });
    } finally {
      this._isRecordingLocation = false;
      this.notifyPropertyChange('isRecordingLocation', this._isRecordingLocation);
    }
  }

  removeLocation(args) {
    // Expression-bound handlers run with `this` set to the item's binding
    // context, not the view model, so resolve the view model from the page.
    const page = args.object.page;
    const viewModel = page ? page.bindingContext : null;
    const item = args.object.bindingContext;
    if (!viewModel || !item) return;

    viewModel.confirmRemoveLocation(item);
  }

  private confirmRemoveLocation(item: any) {
    const activeTransect = this.transectService.getActiveTransect();
    if (!activeTransect) return;

    Dialogs.confirm({
      title: "Remove Location",
      message: `Remove location #${item.serialNumber}${item.label ? ` (${item.label})` : ''} at ${item.coordinates}?`,
      okButtonText: "Yes",
      cancelButtonText: "No"
    }).then(result => {
      if (result) {
        this.transectService.removeLocation(activeTransect.id, item.id);
        this.loadActiveTransect();
      }
    });
  }
}