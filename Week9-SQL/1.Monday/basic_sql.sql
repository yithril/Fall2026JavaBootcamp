/* Queries are questions we ask to the database */

SELECT *
FROM employees;

/*What if I don't want all the columns? */

SELECT EmployeeID, LastName, FirstName, Title
FROM employees; 


/* Can I alphabetize these by name? */
SELECT EmployeeID, FirstName, LastName, Title
FROM employees
ORDER BY LastName DESC;

/* Does order by work with numbers */
SELECT EmployeeID, FirstName, LastName, Salary 
FROM employees
ORDER BY Salary;

/* filtering in SQL is done with WHERE */
/*I want to see only our employees in the USA */
SELECT EmployeeID, FirstName, LastName, Country 
FROM employees
WHERE Country = 'USA';

SELECT EmployeeID, FirstName, LastName, Country
FROM employees
WHERE Country <> 'USA'; -- <> is not equals

/* > < >= <= These are the same as Java */
/*All employees with a salary over 5000 */
SELECT EmployeeID, FirstName, LastName, Salary 
FROM employees 
WHERE Salary > 5000;

/* What orders do we have that ship to Germany, France, and Spain? */
SELECT OrderId, OrderDate, ShipName, ShipCountry
FROM orders 
WHERE ShipCountry = 'Germany' OR ShipCountry = 'France' OR ShipCountry = 'Spain';

SELECT OrderId, OrderDate, ShipName, ShipCountry
FROM orders
WHERE ShipCountry IN ('Germany', 'France', 'Spain');

/*What if I need orders in a date range? */
/*I want all orders between July 1st of 1996 to August 30th of 1996*/
SELECT OrderId, OrderDate, ShipName
FROM orders 
WHERE OrderDate BETWEEN '1996-07-01' AND '1996-08-30';
