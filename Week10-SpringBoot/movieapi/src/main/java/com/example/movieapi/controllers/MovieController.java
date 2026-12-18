package com.example.movieapi.controllers;

import com.example.movieapi.entities.Movie;
import com.example.movieapi.services.MovieService;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/movies")
public class MovieController {
    //Dependency Injection
    @Autowired
    private MovieService movieService;

    //GET /api/movies
    //GET /api/movies?title=batman
    //GET /api/movies?synopsis=hero
    //GET /api/movies?title=batman&synopsis=hero
    @GetMapping
    public ResponseEntity<List<Movie>> getAllMovies(
            @RequestParam(required = false) String title,
            @RequestParam(required = false) String synopsis){
        List<Movie> movies = movieService.getAllMovies(title, synopsis);

        return new ResponseEntity<>(movies, HttpStatus.OK);
    }

    //GET /api/movies/id
    @GetMapping("/{id}")
    public ResponseEntity<Movie> getMovieById(@PathVariable Long id){
        //If I have the movie, I give it to them with a 200
        //If I don't, they get a 404
        var movie = movieService.getMovieById(id);

        if(movie.isPresent()){
            return new ResponseEntity<>(movie.get(), HttpStatus.OK);
        }
        else{
            return new ResponseEntity<>(HttpStatus.NOT_FOUND);
        }
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteMovie(@PathVariable Long id){
        boolean deleteSuccessful = movieService.delete(id);

        if(deleteSuccessful){
            return new ResponseEntity<>(HttpStatus.NO_CONTENT);
        }
        else{
            return new ResponseEntity<>(HttpStatus.NOT_FOUND);
        }
    }

   @PostMapping
   public ResponseEntity<Movie> createMovie(@RequestBody @Valid Movie newMovie){
        Movie movie = movieService.create(newMovie);

        return new ResponseEntity<>(movie, HttpStatus.CREATED);
   }

   @PutMapping("/{id}")
    public ResponseEntity<Movie> updateMovie(@RequestBody @Valid Movie updateMovie, @PathVariable Long id){
        Movie updatedMovie = movieService.update(id, updateMovie);

        if(updateMovie == null){
            return new ResponseEntity<>(HttpStatus.NOT_FOUND);
        }
        else{
            return new ResponseEntity<>(updatedMovie, HttpStatus.OK);
        }
   }
}
