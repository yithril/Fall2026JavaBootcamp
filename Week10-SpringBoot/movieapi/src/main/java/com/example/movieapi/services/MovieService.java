package com.example.movieapi.services;

import com.example.movieapi.entities.Movie;
import com.example.movieapi.repositories.MovieRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Optional;

@Service
public class MovieService {
    //Services uses the repository, so the repository is a dependency
    //Dependency injection
    @Autowired
    MovieRepository movieRepository;

    public List<Movie> getAllMovies(String title, String synopsis){
        boolean hasTitle = title != null && !title.isBlank();
        boolean hasSynopsis = synopsis != null && !synopsis.isBlank();

        if (hasTitle && hasSynopsis) {
            return movieRepository.findByTitleContainingIgnoreCaseAndSynopsisContainingIgnoreCase(title, synopsis);
        }

        if (hasTitle) {
            return movieRepository.findByTitleContainingIgnoreCase(title);
        }

        if (hasSynopsis) {
            return movieRepository.findBySynopsisContainingIgnoreCase(synopsis);
        }

        return movieRepository.findAll();
    }

    //Get movie by ID
    public Optional<Movie> getMovieById(Long id){
        var movie = movieRepository.findById(id);

        return movie;
    }

    public boolean delete(Long id){
        var movieToDelete = movieRepository.findById(id);

        //IsEmpty means we didn't find it
        if(movieToDelete.isEmpty()){
            return false;
        }

        movieRepository.delete(movieToDelete.get());
        return true;
    }

    public Movie create(Movie movie){
        Movie newMovie = movieRepository.save(movie);

        return newMovie;
    }

    public Movie update(Long id, Movie movie){
        Optional<Movie> updateMovie = movieRepository.findById(id);

        if(updateMovie.isEmpty()){
            return null;
        }

        //Pull the movie out of the optional
        //This is so JPA knows which row to update properly.
        Movie movieToUpdate = updateMovie.get();

        movieToUpdate.setTitle(movie.getTitle());
        movieToUpdate.setSynopsis(movie.getSynopsis());
        movieToUpdate.setRating(movie.getRating());
        movieToUpdate.setRunTimeInMinutes(movie.getRunTimeInMinutes());
        movieToUpdate.setLanguage(movie.getLanguage());

        movieRepository.save(movieToUpdate);
        return movieToUpdate;
    }
}
