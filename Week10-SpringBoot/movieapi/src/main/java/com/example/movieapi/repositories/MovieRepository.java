package com.example.movieapi.repositories;

import com.example.movieapi.entities.Movie;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

//Movie because this is for movies
//Long because the primary key in Movie is a Long
//CRUD functions are written for you by default
@Repository
public interface MovieRepository extends JpaRepository<Movie, Long> {
    //SELECT * FROM movies WHERE title LIKE '%Batman%'
    List<Movie> findByTitleContainingIgnoreCase(String title);

    //SELECT * FROM movies WHERE synopsis LIKE '%hero%'
    List<Movie> findBySynopsisContainingIgnoreCase(String synopsis);

    //SELECT * FROM movies WHERE title LIKE '%Batman%' AND synopsis LIKE '%hero%'
    List<Movie> findByTitleContainingIgnoreCaseAndSynopsisContainingIgnoreCase(String title, String synopsis);
}
