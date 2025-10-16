import { ComponentFixture, TestBed, fakeAsync, tick } from '@angular/core/testing';
import { ReactiveFormsModule, FormsModule } from '@angular/forms';
import { BehaviorSubject } from 'rxjs';
import { AvailableRidesComponent } from './available-rides.component';
import { RideService } from '../../services/ride.service';
import { Ride, VehicleType } from '../../models';

describe('AvailableRidesComponent', () => {
  let component: AvailableRidesComponent;
  let fixture: ComponentFixture<AvailableRidesComponent>;
  let rideService: jasmine.SpyObj<RideService>;
  let ridesSubject: BehaviorSubject<Ride[]>;

  const mockRides: Ride[] = [
    {
      id: 'ride_1',
      employeeId: 'EMP001',
      vehicleType: VehicleType.CAR,
      vehicleNo: 'KA01AB1234',
      vacantSeats: 3,
      time: '09:00',
      pickupPoint: 'Koramangala',
      destination: 'Whitefield',
      bookedBy: [],
      createdAt: new Date()
    },
    {
      id: 'ride_2',
      employeeId: 'EMP002',
      vehicleType: VehicleType.BIKE,
      vehicleNo: 'KA02CD5678',
      vacantSeats: 1,
      time: '09:30',
      pickupPoint: 'Indiranagar',
      destination: 'MG Road',
      bookedBy: [],
      createdAt: new Date()
    }
  ];

  beforeEach(async () => {
    ridesSubject = new BehaviorSubject<Ride[]>([]);
    const rideServiceSpy = jasmine.createSpyObj('RideService', ['getAvailableRides', 'bookRide']);
    rideServiceSpy.rides$ = ridesSubject.asObservable();

    await TestBed.configureTestingModule({
      declarations: [ AvailableRidesComponent ],
      imports: [ ReactiveFormsModule, FormsModule ],
      providers: [
        { provide: RideService, useValue: rideServiceSpy }
      ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(AvailableRidesComponent);
    component = fixture.componentInstance;
    rideService = TestBed.inject(RideService) as jasmine.SpyObj<RideService>;
    rideService.getAvailableRides.and.returnValue(mockRides);
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('Component Initialization', () => {
    it('should initialize filter form with current time', () => {
      expect(component.filterForm).toBeDefined();
      expect(component.filterForm.get('searchTime')?.value).toBeTruthy();
      expect(component.filterForm.get('vehicleType')?.value).toBe('');
    });

    it('should load available rides on init', () => {
      expect(rideService.getAvailableRides).toHaveBeenCalled();
      expect(component.availableRides.length).toBe(2);
    });

    it('should set current time', () => {
      expect(component.currentTime).toBeTruthy();
      expect(component.currentTime).toMatch(/^\d{2}:\d{2}$/);
    });

    it('should load vehicle types', () => {
      expect(component.vehicleTypes).toEqual([VehicleType.BIKE, VehicleType.CAR]);
    });
  });

  describe('Filter Functionality', () => {
    it('should reload rides when search time changes', fakeAsync(() => {
      rideService.getAvailableRides.calls.reset();
      
      component.filterForm.patchValue({ searchTime: '10:00' });
      tick(300);

      expect(rideService.getAvailableRides).toHaveBeenCalledWith('10:00', undefined);
    }));

    it('should reload rides when vehicle type filter changes', fakeAsync(() => {
      rideService.getAvailableRides.calls.reset();
      
      component.filterForm.patchValue({ vehicleType: VehicleType.CAR });
      tick(300);

      expect(rideService.getAvailableRides).toHaveBeenCalledWith(jasmine.any(String), VehicleType.CAR);
    }));

    it('should filter by both time and vehicle type', fakeAsync(() => {
      rideService.getAvailableRides.calls.reset();
      
      component.filterForm.patchValue({
        searchTime: '10:00',
        vehicleType: VehicleType.BIKE
      });
      tick(300);

      expect(rideService.getAvailableRides).toHaveBeenCalledWith('10:00', VehicleType.BIKE);
    }));

    it('should reset filters to default', () => {
      component.filterForm.patchValue({
        searchTime: '10:00',
        vehicleType: VehicleType.CAR
      });

      component.resetFilters();

      expect(component.filterForm.get('vehicleType')?.value).toBe('');
      expect(component.filterForm.get('searchTime')?.value).toBeTruthy();
    });
  });

  describe('Ride Display', () => {
    it('should display available rides', () => {
      expect(component.filteredRides.length).toBe(2);
      expect(component.hasAvailableRides).toBe(true);
    });

    it('should show no rides message when empty', () => {
      rideService.getAvailableRides.and.returnValue([]);
      component.loadAvailableRides();

      expect(component.hasAvailableRides).toBe(false);
      expect(component.filteredRides.length).toBe(0);
    });

    it('should format time correctly', () => {
      expect(component.formatTime('09:00')).toBe('9:00 AM');
      expect(component.formatTime('13:30')).toBe('1:30 PM');
      expect(component.formatTime('00:00')).toBe('12:00 AM');
      expect(component.formatTime('12:00')).toBe('12:00 PM');
    });

    it('should return correct vehicle icon', () => {
      expect(component.getVehicleIcon(VehicleType.CAR)).toBe('🚗');
      expect(component.getVehicleIcon(VehicleType.BIKE)).toBe('🏍️');
    });

    it('should generate correct filter summary', () => {
      component.filterForm.patchValue({
        searchTime: '09:00',
        vehicleType: ''
      });

      const summary = component.filterSummary;
      expect(summary).toContain('9:00 AM');
    });

    it('should include vehicle type in filter summary', () => {
      component.filterForm.patchValue({
        searchTime: '09:00',
        vehicleType: VehicleType.CAR
      });

      const summary = component.filterSummary;
      expect(summary).toContain('Car only');
    });
  });

  describe('Booking Modal', () => {
    it('should open booking modal', () => {
      const ride = mockRides[0];
      component.openBookingModal(ride);

      expect(component.showBookingModal).toBe(true);
      expect(component.selectedRide).toBe(ride);
      expect(component.bookingEmployeeId).toBe('');
    });

    it('should close booking modal', () => {
      component.selectedRide = mockRides[0];
      component.showBookingModal = true;
      component.bookingEmployeeId = 'EMP003';

      component.closeBookingModal();

      expect(component.showBookingModal).toBe(false);
      expect(component.selectedRide).toBeNull();
      expect(component.bookingEmployeeId).toBe('');
    });

    it('should clear messages when opening modal', () => {
      component.successMessage = 'Success';
      component.errorMessage = 'Error';

      component.openBookingModal(mockRides[0]);

      expect(component.successMessage).toBe('');
      expect(component.errorMessage).toBe('');
    });
  });

  describe('Booking Functionality', () => {
    beforeEach(() => {
      component.selectedRide = mockRides[0];
      component.showBookingModal = true;
    });

    it('should book ride successfully', fakeAsync(() => {
      rideService.bookRide.and.returnValue({
        success: true,
        message: 'Ride booked successfully'
      });
      component.bookingEmployeeId = 'EMP003';

      component.bookRide();

      expect(rideService.bookRide).toHaveBeenCalledWith('ride_1', 'EMP003');
      expect(component.successMessage).toBe('Ride booked successfully');
      expect(component.errorMessage).toBe('');

      tick(1500);
      expect(component.showBookingModal).toBe(false);
    }));

    it('should handle booking error', () => {
      rideService.bookRide.and.returnValue({
        success: false,
        message: 'You cannot book your own ride'
      });
      component.bookingEmployeeId = 'EMP001';

      component.bookRide();

      expect(component.errorMessage).toBe('You cannot book your own ride');
      expect(component.successMessage).toBe('');
    });

    it('should require employee ID for booking', () => {
      component.bookingEmployeeId = '';

      component.bookRide();

      expect(component.errorMessage).toBe('Please enter your Employee ID');
      expect(rideService.bookRide).not.toHaveBeenCalled();
    });

    it('should trim employee ID before booking', () => {
      rideService.bookRide.and.returnValue({
        success: true,
        message: 'Ride booked successfully'
      });
      component.bookingEmployeeId = '  EMP003  ';

      component.bookRide();

      expect(rideService.bookRide).toHaveBeenCalledWith('ride_1', 'EMP003');
    });

    it('should reload rides after successful booking', fakeAsync(() => {
      rideService.bookRide.and.returnValue({
        success: true,
        message: 'Ride booked successfully'
      });
      rideService.getAvailableRides.calls.reset();
      component.bookingEmployeeId = 'EMP003';

      component.bookRide();
      tick(1500);

      expect(rideService.getAvailableRides).toHaveBeenCalled();
    }));
  });

  describe('Reactive Updates', () => {
    it('should update rides when service emits new data', () => {
      const newRides: Ride[] = [mockRides[0]];
      rideService.getAvailableRides.and.returnValue(newRides);

      ridesSubject.next(newRides);

      expect(rideService.getAvailableRides).toHaveBeenCalled();
    });
  });

  describe('UI Integration', () => {
    it('should render filter form', () => {
      const compiled = fixture.nativeElement;
      expect(compiled.querySelector('#searchTime')).toBeTruthy();
      expect(compiled.querySelector('#vehicleType')).toBeTruthy();
    });

    it('should render ride cards when rides available', () => {
      fixture.detectChanges();
      const compiled = fixture.nativeElement;
      const rideCards = compiled.querySelectorAll('.ride-card');
      
      expect(rideCards.length).toBe(2);
    });

    it('should show no rides message when empty', () => {
      rideService.getAvailableRides.and.returnValue([]);
      component.loadAvailableRides();
      fixture.detectChanges();

      const compiled = fixture.nativeElement;
      const noRidesMessage = compiled.querySelector('.no-rides');
      
      expect(noRidesMessage).toBeTruthy();
    });

    it('should display modal when showBookingModal is true', () => {
      component.openBookingModal(mockRides[0]);
      fixture.detectChanges();

      const compiled = fixture.nativeElement;
      const modal = compiled.querySelector('.modal-overlay');
      
      expect(modal).toBeTruthy();
    });

    it('should not display modal when showBookingModal is false', () => {
      component.showBookingModal = false;
      fixture.detectChanges();

      const compiled = fixture.nativeElement;
      const modal = compiled.querySelector('.modal-overlay');
      
      expect(modal).toBeFalsy();
    });
  });

  describe('Component Cleanup', () => {
    it('should unsubscribe on destroy', () => {
      spyOn(component['destroy$'], 'next');
      spyOn(component['destroy$'], 'complete');

      component.ngOnDestroy();

      expect(component['destroy$'].next).toHaveBeenCalled();
      expect(component['destroy$'].complete).toHaveBeenCalled();
    });
  });
});
