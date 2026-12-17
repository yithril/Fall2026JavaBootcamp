package org.example;

public class Main {
    public static void main(String[] args) {
        //instantiate an electric engine car
        BatteryHealthMonitor bhm = new BatteryHealthMonitor();
        BatteryChecker batteryChecker = new BatteryChecker(bhm);
        ElectricEngine eg = new ElectricEngine(batteryChecker);
        Car car = new Car(eg);

        //instantiate a car with a gasoline engine
    }
}