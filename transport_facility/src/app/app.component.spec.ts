import { ComponentFixture, TestBed } from '@angular/core/testing';
import { AppComponent } from './app.component';
import { AddRideComponent } from './components/add-ride/add-ride.component';
import { AvailableRidesComponent } from './components/available-rides/available-rides.component';
import { ReactiveFormsModule, FormsModule } from '@angular/forms';
import { RideService } from './services/ride.service';

describe('AppComponent', () => {
  let component: AppComponent;
  let fixture: ComponentFixture<AppComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [
        AppComponent,
        AddRideComponent,
        AvailableRidesComponent
      ],
      imports: [
        ReactiveFormsModule,
        FormsModule
      ],
      providers: [RideService]
    }).compileComponents();

    fixture = TestBed.createComponent(AppComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create the app', () => {
    expect(component).toBeTruthy();
  });

  it('should have correct title', () => {
    expect(component.title).toEqual('Transport Facility Management');
  });

  it('should initialize with "add" tab active', () => {
    expect(component.activeTab).toBe('add');
  });

  describe('Tab Navigation', () => {
    it('should switch to available tab', () => {
      component.switchTab('available');
      expect(component.activeTab).toBe('available');
    });

    it('should switch to add tab', () => {
      component.activeTab = 'available';
      component.switchTab('add');
      expect(component.activeTab).toBe('add');
    });

    it('should correctly identify active tab', () => {
      component.activeTab = 'add';
      expect(component.isActiveTab('add')).toBe(true);
      expect(component.isActiveTab('available')).toBe(false);
    });

    it('should correctly identify available tab as active', () => {
      component.activeTab = 'available';
      expect(component.isActiveTab('available')).toBe(true);
      expect(component.isActiveTab('add')).toBe(false);
    });
  });

  describe('UI Rendering', () => {
    it('should render header with title', () => {
      const compiled = fixture.nativeElement;
      const header = compiled.querySelector('.app-header h1');
      expect(header?.textContent).toContain('Transport Facility Management');
    });

    it('should render navigation tabs', () => {
      const compiled = fixture.nativeElement;
      const tabs = compiled.querySelectorAll('.nav-tab');
      expect(tabs.length).toBe(2);
    });

    it('should render Add Ride tab', () => {
      const compiled = fixture.nativeElement;
      const addTab = compiled.querySelector('.nav-tab .tab-text');
      expect(addTab?.textContent).toContain('Add Ride');
    });

    it('should render footer', () => {
      const compiled = fixture.nativeElement;
      const footer = compiled.querySelector('.app-footer');
      expect(footer).toBeTruthy();
      expect(footer?.textContent).toContain('2025 Transport Facility Management');
    });

    it('should show AddRideComponent when add tab is active', () => {
      component.activeTab = 'add';
      fixture.detectChanges();
      const compiled = fixture.nativeElement;
      const addRideComponent = compiled.querySelector('app-add-ride');
      expect(addRideComponent).toBeTruthy();
    });

    it('should show AvailableRidesComponent when available tab is active', () => {
      component.activeTab = 'available';
      fixture.detectChanges();
      const compiled = fixture.nativeElement;
      const availableRidesComponent = compiled.querySelector('app-available-rides');
      expect(availableRidesComponent).toBeTruthy();
    });

    it('should not show AddRideComponent when available tab is active', () => {
      component.activeTab = 'available';
      fixture.detectChanges();
      const compiled = fixture.nativeElement;
      const addRideComponent = compiled.querySelector('app-add-ride');
      expect(addRideComponent).toBeFalsy();
    });

    it('should apply active class to active tab', () => {
      component.activeTab = 'add';
      fixture.detectChanges();
      const compiled = fixture.nativeElement;
      const tabs = compiled.querySelectorAll('.nav-tab');
      expect(tabs[0].classList.contains('active')).toBe(true);
      expect(tabs[1].classList.contains('active')).toBe(false);
    });

    it('should update active class when tab changes', () => {
      component.switchTab('available');
      fixture.detectChanges();
      const compiled = fixture.nativeElement;
      const tabs = compiled.querySelectorAll('.nav-tab');
      expect(tabs[0].classList.contains('active')).toBe(false);
      expect(tabs[1].classList.contains('active')).toBe(true);
    });
  });

  describe('Tab Click Events', () => {
    it('should switch tab when Add Ride button is clicked', () => {
      component.activeTab = 'available';
      fixture.detectChanges();
      
      const compiled = fixture.nativeElement;
      const addTabButton = compiled.querySelectorAll('.nav-tab')[0];
      addTabButton.click();
      
      expect(component.activeTab).toBe('add');
    });

    it('should switch tab when Available Rides button is clicked', () => {
      component.activeTab = 'add';
      fixture.detectChanges();
      
      const compiled = fixture.nativeElement;
      const availableTabButton = compiled.querySelectorAll('.nav-tab')[1];
      availableTabButton.click();
      
      expect(component.activeTab).toBe('available');
    });
  });
});
