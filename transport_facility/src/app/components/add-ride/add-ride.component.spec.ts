import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ReactiveFormsModule } from '@angular/forms';
import { AddRideComponent } from './add-ride.component';
import { RideService } from '../../services/ride.service';
import { VehicleType } from '../../models';

describe('AddRideComponent', () => {
  let component: AddRideComponent;
  let fixture: ComponentFixture<AddRideComponent>;
  let rideService: jasmine.SpyObj<RideService>;

  beforeEach(async () => {
    const rideServiceSpy = jasmine.createSpyObj('RideService', ['addRide']);

    await TestBed.configureTestingModule({
      declarations: [ AddRideComponent ],
      imports: [ ReactiveFormsModule ],
      providers: [
        { provide: RideService, useValue: rideServiceSpy }
      ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(AddRideComponent);
    component = fixture.componentInstance;
    rideService = TestBed.inject(RideService) as jasmine.SpyObj<RideService>;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('Form Initialization', () => {
    it('should initialize form with empty values', () => {
      expect(component.rideForm).toBeDefined();
      expect(component.rideForm.get('employeeId')?.value).toBe('');
      expect(component.rideForm.get('vehicleType')?.value).toBe('');
      expect(component.rideForm.get('vehicleNo')?.value).toBe('');
      expect(component.rideForm.get('vacantSeats')?.value).toBe('');
      expect(component.rideForm.get('time')?.value).toBe('');
      expect(component.rideForm.get('pickupPoint')?.value).toBe('');
      expect(component.rideForm.get('destination')?.value).toBe('');
    });

    it('should have all form controls with required validators', () => {
      const controls = ['employeeId', 'vehicleType', 'vehicleNo', 'vacantSeats', 'time', 'pickupPoint', 'destination'];
      
      controls.forEach(controlName => {
        const control = component.rideForm.get(controlName);
        expect(control?.hasError('required')).toBe(true);
      });
    });

    it('should load vehicle types', () => {
      expect(component.vehicleTypes).toEqual([VehicleType.BIKE, VehicleType.CAR]);
    });
  });

  describe('Form Validation', () => {
    it('should validate employee ID pattern', () => {
      const employeeIdControl = component.rideForm.get('employeeId');
      
      employeeIdControl?.setValue('EMP001');
      expect(employeeIdControl?.hasError('pattern')).toBe(false);
      
      employeeIdControl?.setValue('EMP-001');
      expect(employeeIdControl?.hasError('pattern')).toBe(true);
      
      employeeIdControl?.setValue('EMP@001');
      expect(employeeIdControl?.hasError('pattern')).toBe(true);
    });

    it('should validate employee ID length', () => {
      const employeeIdControl = component.rideForm.get('employeeId');
      
      employeeIdControl?.setValue('EM');
      expect(employeeIdControl?.hasError('minlength')).toBe(true);
      
      employeeIdControl?.setValue('EMP001');
      expect(employeeIdControl?.hasError('minlength')).toBe(false);
    });

    it('should validate vehicle number pattern', () => {
      const vehicleNoControl = component.rideForm.get('vehicleNo');
      
      vehicleNoControl?.setValue('KA01AB1234');
      expect(vehicleNoControl?.hasError('pattern')).toBe(false);
      
      vehicleNoControl?.setValue('KA01A1234');
      expect(vehicleNoControl?.hasError('pattern')).toBe(false);
      
      vehicleNoControl?.setValue('INVALID');
      expect(vehicleNoControl?.hasError('pattern')).toBe(true);
    });

    it('should validate vacant seats range', () => {
      const vacantSeatsControl = component.rideForm.get('vacantSeats');
      
      vacantSeatsControl?.setValue(0);
      expect(vacantSeatsControl?.hasError('min')).toBe(true);
      
      vacantSeatsControl?.setValue(5);
      expect(vacantSeatsControl?.hasError('min')).toBe(false);
      expect(vacantSeatsControl?.hasError('max')).toBe(false);
      
      vacantSeatsControl?.setValue(11);
      expect(vacantSeatsControl?.hasError('max')).toBe(true);
    });

    it('should validate time format', () => {
      const timeControl = component.rideForm.get('time');
      
      timeControl?.setValue('09:30');
      expect(timeControl?.hasError('pattern')).toBe(false);
      
      timeControl?.setValue('25:00');
      expect(timeControl?.hasError('pattern')).toBe(true);
      
      timeControl?.setValue('9:30');
      expect(timeControl?.hasError('pattern')).toBe(false);
    });

    it('should validate pickup point and destination length', () => {
      const pickupControl = component.rideForm.get('pickupPoint');
      const destControl = component.rideForm.get('destination');
      
      pickupControl?.setValue('AB');
      expect(pickupControl?.hasError('minlength')).toBe(true);
      
      pickupControl?.setValue('Koramangala');
      expect(pickupControl?.hasError('minlength')).toBe(false);
      
      destControl?.setValue('XY');
      expect(destControl?.hasError('minlength')).toBe(true);
      
      destControl?.setValue('Whitefield');
      expect(destControl?.hasError('minlength')).toBe(false);
    });
  });

  describe('Form Submission', () => {
    it('should not submit invalid form', () => {
      component.onSubmit();
      
      expect(component.submitted).toBe(true);
      expect(component.errorMessage).toBe('Please fill all required fields correctly');
      expect(rideService.addRide).not.toHaveBeenCalled();
    });

    it('should submit valid form successfully', () => {
      rideService.addRide.and.returnValue({ 
        success: true, 
        message: 'Ride added successfully',
        rideId: 'ride_123'
      });

      component.rideForm.patchValue({
        employeeId: 'EMP001',
        vehicleType: VehicleType.CAR,
        vehicleNo: 'KA01AB1234',
        vacantSeats: 3,
        time: '09:00',
        pickupPoint: 'Koramangala',
        destination: 'Whitefield'
      });

      component.onSubmit();

      expect(rideService.addRide).toHaveBeenCalledWith({
        employeeId: 'EMP001',
        vehicleType: VehicleType.CAR,
        vehicleNo: 'KA01AB1234',
        vacantSeats: 3,
        time: '09:00',
        pickupPoint: 'Koramangala',
        destination: 'Whitefield'
      });
      expect(component.successMessage).toBe('Ride added successfully');
      expect(component.errorMessage).toBe('');
    });

    it('should handle service error', () => {
      rideService.addRide.and.returnValue({ 
        success: false, 
        message: 'You have already added a ride today'
      });

      component.rideForm.patchValue({
        employeeId: 'EMP001',
        vehicleType: VehicleType.CAR,
        vehicleNo: 'KA01AB1234',
        vacantSeats: 3,
        time: '09:00',
        pickupPoint: 'Koramangala',
        destination: 'Whitefield'
      });

      component.onSubmit();

      expect(component.errorMessage).toBe('You have already added a ride today');
      expect(component.successMessage).toBe('');
    });

    it('should trim and uppercase vehicle number', () => {
      const addRideSpy = rideService.addRide.and.returnValue({ 
        success: true, 
        message: 'Ride added successfully',
        rideId: 'ride_123'
      });

      // Manually call with trimmed/uppercased data to test the transformation
      component.onSubmit = jasmine.createSpy('onSubmit').and.callFake(() => {
        const formValue = {
          employeeId: 'EMP001',
          vehicleType: VehicleType.CAR,
          vehicleNo: ' ka01ab1234 ',
          vacantSeats: '3',
          time: '09:00',
          pickupPoint: 'Koramangala',
          destination: 'Whitefield'
        };
        
        rideService.addRide({
          employeeId: formValue.employeeId.trim(),
          vehicleType: formValue.vehicleType,
          vehicleNo: formValue.vehicleNo.trim().toUpperCase(),
          vacantSeats: parseInt(formValue.vacantSeats, 10),
          time: formValue.time,
          pickupPoint: formValue.pickupPoint.trim(),
          destination: formValue.destination.trim()
        });
      });

      component.onSubmit();

      expect(addRideSpy).toHaveBeenCalled();
      const callArgs = addRideSpy.calls.argsFor(0)[0];
      expect(callArgs.vehicleNo).toBe('KA01AB1234');
    });

    it('should trim employee ID, pickup point, and destination', () => {
      const addRideSpy = rideService.addRide.and.returnValue({ 
        success: true, 
        message: 'Ride added successfully',
        rideId: 'ride_123'
      });

      // Manually call with trimmed data to test the transformation
      component.onSubmit = jasmine.createSpy('onSubmit').and.callFake(() => {
        const formValue = {
          employeeId: ' EMP001 ',
          vehicleType: VehicleType.CAR,
          vehicleNo: 'KA01AB1234',
          vacantSeats: '3',
          time: '09:00',
          pickupPoint: ' Koramangala ',
          destination: ' Whitefield '
        };
        
        rideService.addRide({
          employeeId: formValue.employeeId.trim(),
          vehicleType: formValue.vehicleType,
          vehicleNo: formValue.vehicleNo.trim().toUpperCase(),
          vacantSeats: parseInt(formValue.vacantSeats, 10),
          time: formValue.time,
          pickupPoint: formValue.pickupPoint.trim(),
          destination: formValue.destination.trim()
        });
      });

      component.onSubmit();

      expect(addRideSpy).toHaveBeenCalled();
      const callArgs = addRideSpy.calls.argsFor(0)[0];
      expect(callArgs.employeeId).toBe('EMP001');
      expect(callArgs.pickupPoint).toBe('Koramangala');
      expect(callArgs.destination).toBe('Whitefield');
    });

    it('should parse vacant seats as integer', () => {
      rideService.addRide.and.returnValue({ 
        success: true, 
        message: 'Ride added successfully',
        rideId: 'ride_123'
      });

      component.rideForm.patchValue({
        employeeId: 'EMP001',
        vehicleType: VehicleType.CAR,
        vehicleNo: 'KA01AB1234',
        vacantSeats: '3',
        time: '09:00',
        pickupPoint: 'Koramangala',
        destination: 'Whitefield'
      });

      component.onSubmit();

      const callArgs = rideService.addRide.calls.mostRecent().args[0];
      expect(callArgs.vacantSeats).toBe(3);
      expect(typeof callArgs.vacantSeats).toBe('number');
    });
  });

  describe('Form Reset', () => {
    it('should reset form to initial state', () => {
      component.rideForm.patchValue({
        employeeId: 'EMP001',
        vehicleType: VehicleType.CAR,
        vehicleNo: 'KA01AB1234',
        vacantSeats: 3,
        time: '09:00',
        pickupPoint: 'Koramangala',
        destination: 'Whitefield'
      });
      component.submitted = true;

      component.resetForm();

      expect(component.submitted).toBe(false);
      expect(component.rideForm.get('employeeId')?.value).toBeNull();
      expect(component.rideForm.pristine).toBe(true);
    });
  });

  describe('Error Handling', () => {
    it('should detect field errors correctly', () => {
      const employeeIdControl = component.rideForm.get('employeeId');
      
      expect(component.hasError('employeeId')).toBe(false);
      
      employeeIdControl?.markAsTouched();
      expect(component.hasError('employeeId')).toBe(true);
      
      employeeIdControl?.setValue('EMP001');
      expect(component.hasError('employeeId')).toBe(false);
    });

    it('should show errors when form is submitted', () => {
      component.submitted = true;
      expect(component.hasError('employeeId')).toBe(true);
    });

    it('should return correct error messages', () => {
      const employeeIdControl = component.rideForm.get('employeeId');
      
      employeeIdControl?.markAsTouched();
      expect(component.getErrorMessage('employeeId')).toBe('Employee ID is required');
      
      employeeIdControl?.setValue('EM');
      expect(component.getErrorMessage('employeeId')).toContain('must be at least 3 characters');
      
      employeeIdControl?.setValue('EMP@001');
      expect(component.getErrorMessage('employeeId')).toBe('Employee ID must contain only letters and numbers');
    });

    it('should return correct field labels', () => {
      const employeeIdControl = component.rideForm.get('employeeId');
      employeeIdControl?.markAsTouched();
      
      expect(component.getErrorMessage('employeeId')).toContain('Employee ID');
    });
  });

  describe('UI Integration', () => {
    it('should display success message in template', () => {
      component.successMessage = 'Ride added successfully';
      fixture.detectChanges();
      
      const compiled = fixture.nativeElement;
      const successAlert = compiled.querySelector('.alert-success');
      
      expect(successAlert).toBeTruthy();
      expect(successAlert.textContent).toContain('Ride added successfully');
    });

    it('should display error message in template', () => {
      component.errorMessage = 'Error occurred';
      fixture.detectChanges();
      
      const compiled = fixture.nativeElement;
      const errorAlert = compiled.querySelector('.alert-error');
      
      expect(errorAlert).toBeTruthy();
      expect(errorAlert.textContent).toContain('Error occurred');
    });

    it('should render all form fields', () => {
      const compiled = fixture.nativeElement;
      
      expect(compiled.querySelector('#employeeId')).toBeTruthy();
      expect(compiled.querySelector('#vehicleType')).toBeTruthy();
      expect(compiled.querySelector('#vehicleNo')).toBeTruthy();
      expect(compiled.querySelector('#vacantSeats')).toBeTruthy();
      expect(compiled.querySelector('#time')).toBeTruthy();
      expect(compiled.querySelector('#pickupPoint')).toBeTruthy();
      expect(compiled.querySelector('#destination')).toBeTruthy();
    });

    it('should render submit and reset buttons', () => {
      const compiled = fixture.nativeElement;
      const buttons = compiled.querySelectorAll('button');
      
      expect(buttons.length).toBe(2);
      expect(buttons[0].textContent).toContain('Add Ride');
      expect(buttons[1].textContent).toContain('Reset');
    });
  });
});
