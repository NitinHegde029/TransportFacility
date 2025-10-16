# TransportFacility
Transport Facility - A web application for employees to be able to schedule, book pick-up and drop-off transport facility provided by the employees of the company. The employee can only add and book the ride for the current day only.

You should be able to perform the following functionalities -
1. Add a new ride
2. Pick a ride
3. Time matching rides only to be shown (Buffer time of +/- 60 minutes)
4. Search/Filter for available rides based on Vehicle type


The following information needs to be captured while adding a new ride -
1. Employee ID (Mandatory, Unique)
2. Vehicle Type (values - Bike, Car)
3. Vehicle No (Mandatory)
4. Vacant Seats (Mandatory)
5. Time (Mandatory)
6. Pick-up Point (Mandatory)
7. Destination (Mandatory)

   
The following information needs to be captured while picking an available ride -
1. Employee ID
   
The Vacant Seats count should be updated every time an employee books that particular ride. The
Employee ID should not be the same for a particular ride between the employee who has add the
ride and the employee booking. Same employee cannot book a ride twice.
