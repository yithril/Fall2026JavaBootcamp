package com.example.movieapi.entities;

import jakarta.persistence.*;
import jakarta.validation.constraints.*;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Entity
@Table(name = "movies")
@AllArgsConstructor
@NoArgsConstructor //Spring Data JPA requires your entities have a no args constructor
@Getter
@Setter
public class Movie {
    @Id //this is the primary key
    @GeneratedValue(strategy = GenerationType.IDENTITY) //auto increment
    private Long id;

    @NotBlank(message = "Title is required")
    @Size(min = 1, max = 200, message = "Title should be between 1 and 200 characters")
    @Column(nullable = false, length = 200) //This part affects SQL varchar(200)
    private String title;

    @NotBlank(message = "Synopsis required")
    @Column(nullable = false, length = 1000)
    private String synopsis;

    @DecimalMin(value = "0.0", message = "Rating is between 0 and 10")
    @DecimalMax(value = "10.0", message = "Rating is between 0 and 10")
    private Double rating;

    @Positive(message = "Runtime in minutes should be above 0")
    private Integer runTimeInMinutes;

    @NotBlank(message = "Language cannot be blank")
    @Column(nullable = false, length = 50)
    private String language = "English";
}
